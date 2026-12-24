// Copies the published question bank into the database, and reads it back.
import type { Pack, QuizDb, StoredImage } from './db'
import { exclusive } from './lock'
import { gunzipJson, gzipJson, mergeQuestions } from './packs'
import { parseQuestionFile, type BankIndex, type QuestionFile } from './schema'


/** Fetches a file from the published bank/ folder. */
export type Get = (path: string) => Promise<Response>

export const fetchBank: Get = (path) => fetch(`${import.meta.env.BASE_URL}bank/${path}`, { cache: 'no-store' })

async function download(get: Get, path: string) {
  const response = await get(path)
  if (!response.ok) throw new Error(`Could not download ${path} (${response.status})`)
  return response
}

async function readPack(bytes: Uint8Array<ArrayBuffer>) {
  return parseQuestionFile(await gunzipJson(bytes))
}

/** Returns true if anything changed. Throws, leaving the database as it was, if a download fails. */
export async function syncBank(db: QuizDb, get: Get = fetchBank): Promise<boolean> {
  const index: BankIndex = await (await download(get, 'index.json')).json()
  if ((await db.meta.get('bankVersion'))?.value === index.version) return false

  // Download everything first: a transaction cannot wait for the network.
  const images: StoredImage[] = []
  for (const { name, hash } of index.images) {
    if ((await db.images.get(name))?.hash === hash) continue
    images.push({ name, hash, bytes: await (await download(get, `images/${name}`)).arrayBuffer() })
  }

  const bank: QuestionFile[] = []
  for (const { file } of index.packs) {
    bank.push(await readPack(new Uint8Array(await (await download(get, file)).arrayBuffer())))
  }

  await exclusive(async () => {
    const edited = new Set((await db.edits.toArray()).map((e) => e.id))
    const packs: Pack[] = []
    for (const { genre, questions: incoming } of bank) {
      const stored = await db.packs.get(genre)
      const existing = stored ? (await readPack(stored.bytes)).questions : []
      const questions = mergeQuestions(existing, incoming.filter((q) => !edited.has(q.id)))
      if (questions.length > 0) packs.push({ genre, bytes: await gzipJson({ genre, questions }) })
    }

    // All or nothing.
    await db.transaction('rw', db.packs, db.images, db.meta, async () => {
      await db.images.bulkPut(images)
      await db.packs.bulkPut(packs)
      await db.meta.put({ key: 'bankVersion', value: index.version })
    })
  })
  return true
}

export async function loadGenres(db: QuizDb): Promise<QuestionFile[]> {
  const packs = await db.packs.orderBy('genre').toArray()
  return Promise.all(packs.map((p) => readPack(p.bytes)))
}

export async function loadImage(db: QuizDb, name: string): Promise<Blob | undefined> {
  const image = await db.images.get(name)
  return image && new Blob([image.bytes], { type: 'image/webp' })
}

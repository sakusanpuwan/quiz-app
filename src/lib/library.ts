// Adding, editing and deleting questions on the phone.
import type { Pack, QuizDb } from './db'
import { exclusive } from './lock'
import { gzipJson } from './packs'
import { parseQuestionFile, type Question, type QuestionFile } from './schema'
import { loadGenres } from './sync'

const isMine = (image?: string) => !!image?.startsWith('my-') // added on this phone, not from the bank

const pack = async (file: QuestionFile): Promise<Pack> => ({ genre: file.genre, bytes: await gzipJson(file) })

async function write(db: QuizDb, id: string, files: QuestionFile[], oldImage?: string, photo?: { name: string; bytes: ArrayBuffer }) {
  // Compress before the transaction: a transaction closes if it waits for anything else.
  const kept = await Promise.all(files.filter((f) => f.questions.length > 0).map(pack))
  const emptied = files.filter((f) => f.questions.length === 0).map((f) => f.genre)
  await db.transaction('rw', db.packs, db.images, db.edits, async () => {
    await db.packs.bulkPut(kept)
    await db.packs.bulkDelete(emptied)
    if (photo) await db.images.put({ ...photo, hash: '' })
    if (oldImage) await db.images.delete(oldImage)
    await db.edits.put({ id }) // tells bank updates to leave this question alone
  })
}

/** Adds a question, or replaces the one with the same id. `photo` is WebP bytes. */
export function saveQuestion(db: QuizDb, genre: string, question: Question, photo?: ArrayBuffer): Promise<Question> {
  return exclusive(async () => {
    const files = await loadGenres(db)
    const wanted = genre.trim()
    const name = files.find((f) => f.genre.toLowerCase() === wanted.toLowerCase())?.genre ?? wanted
    const old = files.flatMap((f) => f.questions).find((q) => q.id === question.id)
    const image = photo ? `my-${crypto.randomUUID()}.webp` : question.image
    const saved = parseQuestionFile({ genre: name, questions: [{ ...question, ...(image && { image }) }] }).questions[0]

    const changed: QuestionFile[] = []
    let target = files.find((f) => f.genre === name)
    if (!target) target = { genre: name, questions: [] }
    const at = target.questions.findIndex((q) => q.id === saved.id)
    if (at >= 0) target.questions[at] = saved
    else target.questions.push(saved)
    changed.push(target)
    for (const file of files) {
      if (file === target || !file.questions.some((q) => q.id === saved.id)) continue
      changed.push({ genre: file.genre, questions: file.questions.filter((q) => q.id !== saved.id) })
    }

    const replaced = isMine(old?.image) && old?.image !== image ? old?.image : undefined
    await write(db, saved.id, changed, replaced, photo && image ? { name: image, bytes: photo } : undefined)
    return saved
  })
}

export function deleteQuestion(db: QuizDb, id: string): Promise<void> {
  return exclusive(async () => {
    const file = (await loadGenres(db)).find((f) => f.questions.some((q) => q.id === id))
    if (!file) return
    const image = file.questions.find((q) => q.id === id)!.image
    const rest = { genre: file.genre, questions: file.questions.filter((q) => q.id !== id) }
    await write(db, id, [rest], isMine(image) ? image : undefined)
  })
}

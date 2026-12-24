// Turns content/ (easy to edit) into public/bank/ (small to download).
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { join, parse, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'
import { parseQuestionFile, type BankIndex, type Question } from '../src/lib/schema.ts'

const sha = (data: Buffer | string) => createHash('sha256').update(data).digest('hex').slice(0, 16)

export async function buildBank(contentDir: string, outDir: string): Promise<BankIndex> {
  const genres = new Map<string, Question[]>()
  const ids = new Set<string>()
  for (const name of (await readdir(contentDir)).filter((n) => n.endsWith('.json')).sort()) {
    const file = parseQuestionFile(JSON.parse(await readFile(join(contentDir, name), 'utf8')))
    for (const { id } of file.questions) {
      if (ids.has(id)) throw new Error(`duplicate id: ${id} (in ${name})`)
      ids.add(id)
    }
    genres.set(file.genre, [...(genres.get(file.genre) ?? []), ...file.questions])
  }

  await rm(outDir, { recursive: true, force: true })
  await mkdir(join(outDir, 'images'), { recursive: true })

  const images = new Map<string, { source: string; hash: string }>() // keyed by output name
  async function addImage(source: string) {
    const name = `${parse(source).name}.webp`
    const known = images.get(name)
    if (known) {
      if (known.source !== source) throw new Error(`${known.source} and ${source} would both become ${name}`)
      return name
    }
    const path = join(contentDir, 'images', source)
    if (!existsSync(path)) throw new Error(`missing picture: content/images/${source}`)
    const webp = await sharp(path)
      .rotate() // respect the camera's orientation
      .resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 70 })
      .toBuffer()
    await writeFile(join(outDir, 'images', name), webp)
    images.set(name, { source, hash: sha(webp) })
    return name
  }

  const packs: BankIndex['packs'] = []
  const hashes: string[] = []
  for (const [genre, questions] of genres) {
    const packed: Question[] = []
    for (const q of questions) packed.push(q.image ? { ...q, image: await addImage(q.image) } : q)
    const json = JSON.stringify({ genre, questions: packed })
    // Not ".gz": some servers would then unzip it on the way out.
    const file = `${genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pack`
    if (packs.some((p) => p.file === file)) throw new Error(`two genres would both be saved as ${file}`)
    await writeFile(join(outDir, file), gzipSync(json, { level: 9 }))
    packs.push({ genre, file })
    hashes.push(sha(json))
  }

  const imageList = [...images].map(([name, { hash }]) => ({ name, hash }))
  const index: BankIndex = { version: sha(JSON.stringify([hashes, imageList])), packs, images: imageList }
  await writeFile(join(outDir, 'index.json'), JSON.stringify(index))
  return index
}

// Run directly (npm run pack), as opposed to imported by a test.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = await buildBank('content', 'public/bank')
  let bytes = 0
  for (const name of await readdir('public/bank', { recursive: true })) {
    const info = await stat(join('public/bank', name))
    if (info.isFile()) bytes += info.size
  }
  console.log(`Packed ${index.packs.length} genres and ${index.images.length} images: ${(bytes / 1024).toFixed(1)} KB`)
}

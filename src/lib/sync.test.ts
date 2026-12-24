import 'fake-indexeddb/auto'
import { gzipSync } from 'node:zlib'
import { beforeEach, describe, expect, test } from 'vitest'
import { QuizDb } from './db'
import { loadGenres, loadImage, syncBank } from './sync'

const q = (id: string, image?: string) => ({ id, prompt: id, options: ['a', 'b'], answer: 0, ...(image && { image }) })

/** A pretend web server holding one published bank. */
function server(version: string, questions: ReturnType<typeof q>[], images: Record<string, string> = {}) {
  const requests: string[] = []
  const files: Record<string, BodyInit> = {
    'index.json': JSON.stringify({
      version,
      packs: [{ genre: 'History', file: 'history.pack' }],
      images: Object.entries(images).map(([name, content]) => ({ name, hash: content })),
    }),
    'history.pack': gzipSync(JSON.stringify({ genre: 'History', questions })),
  }
  for (const [name, content] of Object.entries(images)) files[`images/${name}`] = content
  const get = async (path: string) => {
    requests.push(path)
    return path in files ? new Response(files[path]) : new Response(null, { status: 404 })
  }
  return { get, requests }
}

const offline = async () => {
  throw new TypeError('Failed to fetch')
}
const ids = async (db: QuizDb) => (await loadGenres(db)).flatMap((g) => g.questions.map((x) => x.id))

let db: QuizDb
let name = 0
beforeEach(() => {
  db = new QuizDb(`test-${name++}`)
})

describe('syncBank', () => {
  test('stores questions and images that are still there after reopening', async () => {
    await syncBank(db, server('v1', [q('1', 'a.webp')], { 'a.webp': 'picture' }).get)
    db.close()
    const reopened = new QuizDb(db.name)
    expect(await ids(reopened)).toEqual(['1'])
    expect(await (await loadImage(reopened, 'a.webp'))!.text()).toBe('picture')
  })

  test('downloads only the index when the version has not changed', async () => {
    await syncBank(db, server('v1', [q('1')]).get)
    const again = server('v1', [q('1')])
    expect(await syncBank(db, again.get)).toBe(false)
    expect(again.requests).toEqual(['index.json'])
  })

  test('merges a new version and skips images it already has', async () => {
    await syncBank(db, server('v1', [q('1', 'a.webp')], { 'a.webp': 'picture' }).get)
    const next = server('v2', [q('2')], { 'a.webp': 'picture' })
    expect(await syncBank(db, next.get)).toBe(true)
    expect(await ids(db)).toEqual(['1', '2'])
    expect(next.requests).not.toContain('images/a.webp')
  })

  test('keeps what it has when offline', async () => {
    await syncBank(db, server('v1', [q('1')]).get)
    await expect(syncBank(db, offline)).rejects.toThrow()
    expect(await ids(db)).toEqual(['1'])
  })

  test('saves nothing from a half-finished download', async () => {
    await syncBank(db, server('v1', [q('1')]).get)
    const broken = server('v2', [q('2')], { 'a.webp': 'x' })
    const get = async (path: string) => (path.startsWith('images/') ? new Response(null, { status: 500 }) : broken.get(path))
    await expect(syncBank(db, get)).rejects.toThrow('a.webp')
    expect(await ids(db)).toEqual(['1'])
  })
})

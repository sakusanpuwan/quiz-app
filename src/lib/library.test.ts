import 'fake-indexeddb/auto'
import { gzipSync } from 'node:zlib'
import { beforeEach, describe, expect, test } from 'vitest'
import { QuizDb } from './db'
import { deleteQuestion, saveQuestion } from './library'
import { loadGenres, loadImage, syncBank } from './sync'

const q = (id: string, prompt = id) => ({ id, prompt, options: ['a', 'b'], answer: 0 })
const photo = () => new TextEncoder().encode('picture').buffer

function server(version: string, questions: ReturnType<typeof q>[]) {
  const files: Record<string, BodyInit> = {
    'index.json': JSON.stringify({ version, packs: [{ genre: 'History', file: 'h.pack' }], images: [] }),
    'h.pack': new Uint8Array(gzipSync(JSON.stringify({ genre: 'History', questions }))),
  }
  return async (path: string) => new Response(files[path])
}

let db: QuizDb
let n = 0
beforeEach(async () => {
  db = new QuizDb(`library-${n++}`)
  await syncBank(db, server('v1', [q('1'), q('2')]))
})

const all = async () =>
  (await loadGenres(db)).flatMap((g) => g.questions.map((x) => `${g.genre}:${x.id}:${x.prompt}`))

describe('saveQuestion', () => {
  test('adds a question to a new genre, with its photo', async () => {
    await saveQuestion(db, 'Exams', q('my-1'), photo())
    const exams = (await loadGenres(db))[0]
    expect(exams.genre).toBe('Exams')
    expect(await (await loadImage(db, exams.questions[0].image!))!.text()).toBe('picture')
  })

  test('reuses an existing genre whatever its capitals', async () => {
    await saveQuestion(db, ' history ', q('my-1'))
    expect((await loadGenres(db)).map((g) => g.genre)).toEqual(['History'])
  })

  test('moves a question between genres without leaving a copy', async () => {
    await saveQuestion(db, 'Exams', q('1', 'edited'))
    expect(await all()).toEqual(['Exams:1:edited', 'History:2:2'])
  })

  test('rejects a question with repeated options and changes nothing', async () => {
    await expect(saveQuestion(db, 'History', { ...q('my-1'), options: ['a', 'a'] })).rejects.toThrow('options')
    expect(await all()).toHaveLength(2)
  })

  test('drops the old photo when it is replaced', async () => {
    const first = await saveQuestion(db, 'History', q('my-1'), photo())
    await saveQuestion(db, 'History', first, photo())
    expect(await db.images.count()).toBe(1)
  })
})

describe('deleteQuestion', () => {
  test('removes the question, its photo and an emptied genre', async () => {
    await saveQuestion(db, 'Exams', q('my-1'), photo())
    await deleteQuestion(db, 'my-1')
    expect((await loadGenres(db)).map((g) => g.genre)).toEqual(['History'])
    expect(await db.images.count()).toBe(0)
  })
})

describe('bank updates', () => {
  test('keep your edits, deletions and additions', async () => {
    await saveQuestion(db, 'History', q('1', 'mine'))
    await deleteQuestion(db, '2')
    await saveQuestion(db, 'History', q('my-1'))
    await syncBank(db, server('v2', [q('1', 'theirs'), q('2'), q('3')]))
    expect((await all()).sort()).toEqual(['History:1:mine', 'History:3:3', 'History:my-1:my-1'])
  })

  test('do not lose a question saved while they are being applied', async () => {
    await Promise.all([syncBank(db, server('v2', [q('3')])), saveQuestion(db, 'History', q('my-1'))])
    expect(await all()).toHaveLength(4)
  })
})

test('a photo is shrunk to fit 800px without stretching or enlarging', async () => {
  const { fitWithin } = await import('./photo')
  expect(fitWithin(4000, 3000, 800)).toEqual({ width: 800, height: 600 })
  expect(fitWithin(300, 200, 800)).toEqual({ width: 300, height: 200 })
})

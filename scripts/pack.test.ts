import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { buildBank } from './pack.ts'

let root: string
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'bank-'))
  await mkdir(join(root, 'content/images'), { recursive: true })
})
afterEach(() => rm(root, { recursive: true, force: true }))

const question = { id: '1', prompt: 'p', options: ['a', 'b'], answer: 0, image: 'big.png' }
const write = (name: string, data: unknown) => writeFile(join(root, 'content', name), JSON.stringify(data))
const picture = () =>
  sharp({ create: { width: 2000, height: 1000, channels: 3, background: '#bc002d' } })
    .png()
    .toFile(join(root, 'content/images/big.png'))
const run = () => buildBank(join(root, 'content'), join(root, 'bank'))

test('writes a gzipped pack per genre and shrinks images to WebP', async () => {
  await picture()
  await write('history.json', { genre: 'World History', questions: [question] })
  const index = await run()

  expect(index.packs).toEqual([{ genre: 'World History', file: 'world-history.pack' }])
  const pack = JSON.parse(gunzipSync(await readFile(join(root, 'bank/world-history.pack'))).toString())
  expect(pack.questions[0].image).toBe('big.webp')
  const meta = await sharp(await readFile(join(root, 'bank/images/big.webp'))).metadata()
  expect([meta.format, meta.width, meta.height]).toEqual(['webp', 800, 400])
})

test('gives the same version for the same content and a new one after a change', async () => {
  await picture()
  await write('history.json', { genre: 'History', questions: [question] })
  const first = await run()
  expect((await run()).version).toBe(first.version)
  await write('history.json', { genre: 'History', questions: [{ ...question, prompt: 'new' }] })
  expect((await run()).version).not.toBe(first.version)
})

test('stops when a picture is missing', async () => {
  await write('history.json', { genre: 'History', questions: [question] })
  await expect(run()).rejects.toThrow('big.png')
})

test('stops when two files reuse an id', async () => {
  await picture()
  await write('a.json', { genre: 'A', questions: [question] })
  await write('b.json', { genre: 'B', questions: [question] })
  await expect(run()).rejects.toThrow('duplicate id: 1')
})

// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { cleanup, render, screen } from '@testing-library/react'
import { gzipSync } from 'node:zlib'
import { afterEach, describe, expect, test } from 'vitest'
import { QuizDb } from './lib/db'
import Root from './Root'

afterEach(cleanup)

const offline = async () => {
  throw new TypeError('Failed to fetch')
}

describe('Root', () => {
  test('explains what to do when the first launch is offline', async () => {
    render(<Root db={new QuizDb('root-offline')} get={offline} />)
    expect(await screen.findByText(/connect to the internet/i)).toBeTruthy()
  })

  test('downloads the bank, then shows its genres', async () => {
    const files: Record<string, BodyInit> = {
      'index.json': JSON.stringify({ version: 'v1', packs: [{ genre: 'History', file: 'h.pack' }], images: [] }),
      'h.pack': new Uint8Array(gzipSync(JSON.stringify({ genre: 'History', questions: [{ id: '1', prompt: 'p', options: ['a', 'b'], answer: 0 }] }))),
    }
    render(<Root db={new QuizDb('root-online')} get={async (path) => new Response(files[path])} />)
    expect(await screen.findByRole('button', { name: 'History' })).toBeTruthy()
  })
})

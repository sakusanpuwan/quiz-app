// The on-phone database (IndexedDB). Dexie makes it pleasant to use.
import { Dexie, type EntityTable } from 'dexie'
import type { Progress, Streak } from './progress'

export type Pack = { genre: string; bytes: Uint8Array<ArrayBuffer> } // gzipped QuestionFile
export type StoredImage = { name: string; hash: string; bytes: ArrayBuffer }
export type Meta = { key: 'bankVersion' | 'streak'; value: string | Streak }

export type Edit = { id: string } // a question you added, changed or deleted

export class QuizDb extends Dexie {
  packs!: EntityTable<Pack, 'genre'>
  images!: EntityTable<StoredImage, 'name'>
  meta!: EntityTable<Meta, 'key'>
  progress!: EntityTable<Progress, 'id'>
  edits!: EntityTable<Edit, 'id'>

  constructor(name = 'quiz') {
    super(name)
    // Only the keys are listed. Old versions stay, so phones can upgrade without losing data.
    this.version(1).stores({ packs: 'genre', images: 'name', meta: 'key' })
    this.version(2).stores({ progress: 'id' })
    this.version(3).stores({ edits: 'id' })
  }
}

export async function loadHistory(db: QuizDb) {
  const progress = await db.progress.toArray()
  const streak = (await db.meta.get('streak'))?.value as Streak | undefined
  return { progress, streak }
}

export async function saveAnswer(db: QuizDb, row: Progress, streak: Streak) {
  await db.transaction('rw', db.progress, db.meta, async () => {
    await db.progress.put(row)
    await db.meta.put({ key: 'streak', value: streak })
  })
}

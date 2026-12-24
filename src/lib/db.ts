// The on-phone database (IndexedDB). Dexie makes it pleasant to use.
import { Dexie, type EntityTable } from 'dexie'

export type Pack = { genre: string; bytes: Uint8Array<ArrayBuffer> } // gzipped QuestionFile
export type StoredImage = { name: string; hash: string; bytes: ArrayBuffer }
export type Meta = { key: 'bankVersion'; value: string }

export class QuizDb extends Dexie {
  packs!: EntityTable<Pack, 'genre'>
  images!: EntityTable<StoredImage, 'name'>
  meta!: EntityTable<Meta, 'key'>

  constructor(name = 'quiz') {
    super(name)
    // Only the keys are listed here. Changing this later means adding version(2).
    this.version(1).stores({ packs: 'genre', images: 'name', meta: 'key' })
  }
}

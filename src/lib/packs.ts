import type { Question } from './schema'

/** Turns a value into gzipped JSON, using the compressor built into the browser. */
export async function gzipJson(value: unknown): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Response(JSON.stringify(value)).body!.pipeThrough(new CompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export async function gunzipJson(bytes: Uint8Array<ArrayBuffer>): Promise<unknown> {
  const stream = new Response(bytes).body!.pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
}

/** Incoming questions replace ones with the same id; everything else is kept. */
export function mergeQuestions(existing: Question[], incoming: Question[]): Question[] {
  const byId = new Map(existing.map((q) => [q.id, q]))
  for (const q of incoming) byId.set(q.id, q)
  return [...byId.values()]
}

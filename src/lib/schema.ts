// The shape of a question file. Used by the app and, later, by the pack script.
import { z } from 'zod'

const text = z.string().trim().min(1)

const questionSchema = z
  .strictObject({
    id: text,
    prompt: text,
    options: z.array(text).min(2).max(4),
    answer: z.int().min(0), // counts from 0
    explanation: text.optional(),
    image: text.optional(),
  })
  .refine((q) => q.answer < q.options.length, {
    path: ['answer'],
    message: 'answer must point at one of the options',
  })
  .refine((q) => new Set(q.options).size === q.options.length, {
    path: ['options'],
    message: 'options must all be different',
  })

const questionFileSchema = z
  .strictObject({ genre: text, questions: z.array(questionSchema) })
  .superRefine((file, ctx) => {
    const seen = new Set<string>()
    for (const { id } of file.questions) {
      if (seen.has(id)) ctx.addIssue({ code: 'custom', message: `duplicate id: ${id}` })
      seen.add(id)
    }
  })

export type Question = z.infer<typeof questionSchema>
export type QuestionFile = z.infer<typeof questionFileSchema>

/** Returns the file if it is valid, otherwise throws an error naming each problem. */
export function parseQuestionFile(data: unknown): QuestionFile {
  const result = questionFileSchema.safeParse(data)
  if (!result.success) throw new Error(z.prettifyError(result.error))
  return result.data
}

/** The list of files in the published bank, written by scripts/pack.ts. */
export type BankIndex = {
  version: string
  packs: { genre: string; file: string }[]
  images: { name: string; hash: string }[]
}

# Study notes

## Stage 0: setup
- **npm** installs packages (like pip or Maven). `package.json` lists them and names the scripts.
- `npm run dev` starts the app locally, `npm test` runs the tests, `npm run build` makes the files to publish.
- **Vite** is the build tool. **TypeScript** is JavaScript with types checked before it runs.
- Files share code with `export` and `import` (ES modules).

## Stage 1: question format
Read `src/lib/schema.ts` with `src/lib/schema.test.ts`.

- TypeScript types disappear when the code runs, so they cannot check a JSON file. **Zod** checks data at run time.
- `z.infer` builds the TypeScript type from the same schema, so the two cannot drift apart.
- `.refine` adds rules that span fields, such as "answer must point at an option".
- The tests were written first and failed before the code existed. This is test-driven development.

**Try it:** break a question in `content/history.json` (set `answer` to 9), run `npm test`, read the message, then undo it.

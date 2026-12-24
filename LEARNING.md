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

## Stage 2: quiz screens
Read `src/App.tsx`, then `src/screens/Home.tsx` and `Quiz.tsx`.

- A **component** is a function that returns what the screen should look like (JSX).
- **Props** are its arguments. `Home` is given the genres and functions to call when you tap.
- **State** (`useState`) is data a component remembers. When you set it, React runs the function again and updates the screen. You never edit the page by hand.
- State lives in the closest component that needs it: the selected genres in `App`, the chosen answer in `Quiz`.
- `.map` turns a list into elements; `key` lets React tell them apart.
- **CSS modules** keep class names local to the files that import them. Shared colours are CSS variables in `theme.css`.
- `picker.ts` takes its random function as an argument, so tests can control it.
- The screen tests find buttons by their visible names and click them, as you would.

**Try it:** with `npm run dev` running, change `--primary` in `src/theme.css` and save. The page updates at once.

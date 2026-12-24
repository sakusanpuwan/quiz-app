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

## Stage 3: compressed packs and the database
Read in this order: `scripts/pack.ts`, `src/lib/packs.ts`, `db.ts`, `sync.ts`, `src/Root.tsx`.

- `npm run pack` turns `content/` into `public/bank/`: one gzipped pack per genre and WebP pictures. It runs by itself before `npm run dev` and `npm run build`. If the dev server is already running, run it after editing questions, then reload.
- **async/await:** slow work (network, database) returns a *promise*. `await` pauses that function, not the whole page.
- **IndexedDB** is a database inside the browser. Dexie wraps it.
- **Transaction:** all the writes happen or none do, so a dropped connection cannot leave half a bank.
- **useEffect** runs after the screen is drawn, for work such as loading. The function it returns cleans up.
- The app shows saved questions first, then checks for a newer bank. This is "offline first".

**Try it:** add a question to `content/science.json`, run `npm run pack`, reload, and watch it arrive. In the browser's developer tools, look under Application, then IndexedDB.

## Stage 4: installable and offline
Read `vite.config.ts`, then `src/Updater.tsx`.

- A **service worker** is a script the browser keeps running between your app and the network. It serves a saved copy of the app, so it opens with no connection.
- The **web manifest** gives the name, icons and full-screen display used on the Home Screen.
- Two kinds of storage: the service worker's cache holds the app; IndexedDB holds the questions.
- A new version downloads in the background and waits until you tap the banner.

**Try it:** `npm run build`, `npm run preview`, open the page, stop the server with Ctrl+C, then reload.

## Stage 5: wrong pile and streak
Read `src/lib/progress.ts` and `picker.ts` with their tests.

- **Pure functions** take values and return new ones, with no screen or database. That makes the rules easy to test.
- State is replaced, not edited: `new Map(progress).set(...)`. React notices a new object, not a changed one.
- **Database migration:** `version(2)` adds the `progress` table and leaves existing data alone.
- To change the rules, edit `GAP` and `WRONG_SHARE` in `picker.ts`, or `RIGHT_TO_CLEAR` in `progress.ts`.

## Stage 6: adding and editing in the app
Read `src/lib/library.ts`, then `src/screens/QuestionForm.tsx` and `photo.ts`.

- **Controlled inputs:** React state holds what each box shows, and `onChange` updates it.
- `event.preventDefault()` stops the browser's own form submission, which would reload the page.
- The `edits` table lists questions you changed or deleted, so bank updates skip them.
- **Race condition:** an update and a save could both rewrite a pack. `lock.ts` makes them take turns.
- **WebAssembly** runs compiled code in the browser. The WebP encoder is loaded only when you save a photo.

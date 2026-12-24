# Quiz

An offline quiz app for iPhone, built with React and TypeScript.

## Run it on your computer
- `npm install` (first time only)
- `npm run dev` to work on it
- `npm test` to run the tests
- `npm run build` then `npm run preview` to try the published version, including offline use

Questions live in `content/`. After editing them while the dev server is running, run `npm run pack`.

## Publish it (once)
1. Create an empty repository on GitHub and push the `main` branch to it.
2. In Cloudflare, create a project from that repository. Build command `npm run build`. `wrangler.jsonc` tells Cloudflare to publish `dist/`.

If a build fails, check `.node-version`: Cloudflare builds with that version of Node.

Every later push to `main` publishes automatically.

The published site, including the questions in `content/`, can be read by anyone who has its address.

## Install on the iPhone
1. Open the site address in **Safari**.
2. Tap Share, then **Add to Home Screen**.
3. Open it **from the new icon while online**, so it downloads the questions.
4. Turn on Airplane Mode and reopen it to check.

Removing the icon deletes the app's data.

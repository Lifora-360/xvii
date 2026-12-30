# XVII
A private life app: Today, World, Week, Body, Goal map, Year, and an optional UPSC library. Each person's data syncs to their own private account, and works offline.

- `npm install`, then `npm run dev`
- `npm test`: planner parser, streaks, score, XP, revision gaps, undo, backup
- `npm run build`: installable website in `dist/` (needs HTTPS hosting)
- `npm run build:single`: one self-contained page in `dist-single/`, used for previews; no accounts
- `KEYS=../signing android/build.sh`: Android app in `android/out/XVII.apk`. Raise `VERSION_CODE` for every update and always sign with the same key, or phones refuse the update. The app opens the live website, so it only needs rebuilding when `Main.java` changes. `public/.well-known/assetlinks.json` lets invite links open in it.
- `art/`: Python that renders the muscle figure, lake and moon

## Accounts and sync
- `api/[op].js` and `server/core.js`: invite-only accounts and one private document per person, in Postgres. Needs `DATABASE_URL` and `SETUP_CODE` (the first person to join with it becomes the owner).
- `src/cloud.ts` syncs; `src/merge.ts` joins work from two devices.
- Try it here: `DATABASE_URL=... SETUP_CODE=... node server/local.js` after `npm run build`.
- `TEST_DB=postgres://.../something_test npm test` also runs the privacy and sign-in tests. That database is wiped.

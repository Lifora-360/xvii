# XVII
A private life app: Today, World, Week, Body, Goal map, Year, and an optional UPSC library. Data stays on the device.

- `npm install`, then `npm run dev`
- `npm test`: planner parser, streaks, score, XP, revision gaps, undo, backup
- `npm run build`: installable website in `dist/` (needs HTTPS hosting)
- `npm run build:single`: one self-contained page in `dist-single/`, used by the Android app
- `KEYS=../signing android/build.sh`: Android app in `android/out/XVII.apk`. Raise `VERSION_CODE` for every update and always sign with the same key, or phones refuse the update.
- `art/`: Python that renders the muscle figure, lake and moon

# SmartCalc Pro 3.0

Calculator + tools + AI study companion, packaged for Android with Capacitor.

## What's inside
- **Calculator** – Simple, Scientific (two-line display, two rows of scientific keys) and **Programmer** (Hex · Dec · Oct · Bin, AND/OR/XOR/NOT/shifts/mod, live conversion), memory keys, history.
- **Tools** (grid icon) – search, favourites, categories. No back button; a Calculator button returns home.
  Percentage, Equations (linear, quadratic, 2×2, 3×3 with step-by-step *Solution*), Average, Proportion, Shapes, Bodies,
  Length, Speed, Temperature, Weight, Area, Volume, Time, Data, Currency (live rates, cached offline), Tip, BMI, Age, Date difference, Loan.
  Tap any result to copy it.
- **Study Companion** – solves equations, geometry, percentages and basic physics **on-device** (`www/js/solver.js`); everything else
  (and photos/PDFs) goes to OpenRouter. Copy/Share on each answer, save + rename chats, `+` for camera / photos / documents.
- **Study tools** – Formula Sheets (Maths / Physics / Chemistry with explanations, units, examples, copy and Ask AI), GPA / CGPA (5.0 and 4.0), Graph Plotter, Fractions, Matrix.
- **Editable cursor** – tap or slide on the expression (or use ‹ ›) to fix a mistake without clearing.
- **Settings** – theme (system / dark / light), decimals, number format, angle unit, key vibration.
- **Docs** and **Support the developer** are in the ≡ menu.

## Develop
```bash
npm test          # engine, solver and programmer-mode tests
npm run serve     # open www/ in a browser
```
## App icon
`python3 scripts/make-icons.py` regenerates the launcher icons into `resources/` (adaptive + legacy + round). `scripts/build-apk.sh` copies them into the Android project.

## Build the APK
Unchanged: push a tag (`git tag v3.0.0 && git push --tags`) and GitHub Actions builds the APK, or run `npm run apk` locally.

## Publishing on Google Play
See [docs/PLAY-STORE.md](docs/PLAY-STORE.md). The **Build Play Store AAB** workflow builds a signed `.aab` targeting Android 16 (API 36).

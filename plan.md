# Plan: Phase 1, Closet

Status: implemented, pending the check on the Android phone.

Done when a garment can be added without internet and is still there after restarting the app.
Each step is checked with tests and lint, then committed and pushed.

## 1. Base project
- Expo SDK 58, TypeScript, Expo Router. Generate in a temporary folder and move it to the root.
- New: `package.json`, `app.json`, `tsconfig.json`, `eslint.config.js`, `jest.config.js`.
- `.gitignore`, line 7 onward: add what the Expo template ignores.
- `CLAUDE.md`, line 43: real run, lint and test commands, including a single test.
- `CLAUDE.md`, line 57: use Expo Go until background removal is added.

## 2. Theme and reusable components
- New: `src/theme/theme.ts` (colors, radii, Hanken Grotesk).
- New in `src/components/`: `Button.tsx`, `IconButton.tsx`, `Chip.tsx`, `TextField.tsx`, `ScreenHeader.tsx`, `GarmentCard.tsx`.
- New: `src/app/(tabs)/_layout.tsx`, bottom navigation; Combinar, Outfits and Calendario say "Próximamente".

## 3. Data
- New: `src/database/migrations.ts`, tables `categories` and `garments`, six categories seeded.
- New: `src/repositories/garmentRepository.ts`, `categoryRepository.ts`.
- New: `src/services/garmentService.ts` (validation, soft delete), `imageStorageService.ts`.
- New: `src/services/colorService.ts`, reads pixels with Skia, ignores white, names the color.
- New: `src/types/Garment.ts`, `Category.ts`.

## 4. Screens
- New: `src/screens/ClosetScreen.tsx`: grid, count, search, category filters.
- New: `src/screens/GarmentFormScreen.tsx`: add and edit, camera or gallery, name, category, color, season.
- New: `src/screens/GarmentDetailScreen.tsx`: photo, favorite, edit, delete.
- New: route files in `src/app/` for those screens.
- Usage stats, "Combina con" and "Crear outfit" wait for phases 2 and 3.

## 5. Verification
- Tests next to the color, garment service and repository code.
- On the Android phone with Expo Go: add in airplane mode, restart, confirm it is still there.

## Assumptions to confirm
- Categories are fixed in this phase.
- Season defaults to "Todo el año".

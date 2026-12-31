# Plan: Phase 2, Outfits

Status: implemented, pending the check on the Android phone.

Done when an outfit is built and saved, with or without head and layer.
Phase 1 is still pending the check on the Android phone.

## 1. Data

- `src/database/migrations.ts`, line 41: add a second migration with tables `outfits` and `outfit_garments`.
- New: `src/types/Outfit.ts`.
- New: `src/repositories/outfitRepository.ts`, including deleted garments that an outfit still uses.
- New: `src/services/outfitService.ts` (validation, create, edit, soft delete, garments that go together) and its test.
- New: `src/utils/outfitSlots.ts` (previous, next and random garment per row) and its test.
- `src/context/ServicesContext.tsx`, lines 10-28: add `outfitService`.

## 2. Combine

- New: `src/components/SlotRow.tsx`, one garment with arrows.
- `src/components/IconButton.tsx`, lines 7 and 30: add forward and shuffle icons.
- New: `src/screens/CombineScreen.tsx`: rows Cabeza, Arriba, Abajo and Calzado, optional layer, random, save.
- New: `src/screens/OutfitSaveScreen.tsx`: name and occasion, reusing `TextField`, `ChipSelector` and `Button`.
- `src/app/(tabs)/combine.tsx`, lines 1-4: use `CombineScreen`.
- New: `src/app/outfit/save.tsx`.

## 3. Outfits

- New: `src/components/OutfitCard.tsx`.
- New: `src/screens/OutfitsScreen.tsx`: count, filters Todos, Trabajo, Casual and Noche.
- New: `src/screens/OutfitDetailScreen.tsx`: view, edit and delete.
- `src/app/(tabs)/outfits.tsx`, lines 1-4: use `OutfitsScreen`.
- New: `src/app/outfit/[id].tsx`.

## 4. Garment detail

- `src/screens/GarmentDetailScreen.tsx`, after line 64: "En outfits" count and "Combina con" (garments that share an outfit).
- Same file, line 68: button "Crear outfit con esta prenda".

## 5. Close

- `CLAUDE.md`, line 43: update the project status.
- Run lint, typecheck and tests, then commit and push after each section.

## Assumptions to confirm

- Garments are shown in separate rows, as in the mockup.
- Accessories have no row in Combine for now.
- Occasions are fixed: Trabajo, Casual, Noche.
- A row without garments stays empty; an outfit needs at least one garment.

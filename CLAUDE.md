# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working rules

### Plan before executing
- Every time a change is requested, create or update `plan.md` with the changes to implement, stating the file name and line of code of each one (for new files, the proposed path).
- **Do not execute anything until the user explicitly says so.** Writing `plan.md` is the only thing allowed before that order.

### Commit and push
- After each approved change, commit it and push it to the remote repository.

### Code
- Write code in English: names and comments. Visible interface text stays in Spanish, as in the brief.
- Comments are plain text only, with no emojis or symbols, and unobtrusive: only where necessary, for example at the start of a function.
- Use modern, supported technologies; nothing obsolete or abandoned.

### Reuse
- Before writing code, check whether a component, function or utility that does the same already exists, and use it.
- If what exists almost fits, consider a refactor to make it reusable and reduce duplicated code.
- Create new components with reuse in mind.

### Naming (React Native)
Always follow React Native conventions:

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `UserProfile.tsx` |
| Screens | PascalCase | `HomeScreen.tsx` |
| Hooks | camelCase with `use` prefix | `useAuth.ts` |
| Variables | camelCase | `userName` |
| Functions | camelCase | `getUserData()` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL` |
| Interfaces | PascalCase | `User` |
| Types | PascalCase | `UserResponse` |
| Services | camelCase | `authService.ts` |
| Context | PascalCase | `AuthContext.tsx` |
| Styles | camelCase | `container`, `headerTitle` |

## Project status

Phases 1 (Closet) and 2 (Outfits) are done and checked on the phone. Phase 3 (Calendar and backup) is done and checked on the phone. The background removal technical test is in progress. The app is an Expo SDK 58 project with routes in `src/app/`.

```
npm start                        # Expo dev server, open with the development build on the phone
npm run android                  # compile the development build and install it by USB
npm run lint
npm run typecheck
npm test
npm test -- colorService         # one test file
npm test -- -t "soft delete"     # tests by name
```

Install packages with `npx expo install <package>` so versions match the SDK. Expo APIs change between SDKs: check the types in `node_modules` or the versioned docs at https://docs.expo.dev/versions/v58.0.0/.

The brief is the source of truth for scope, rules and plan. Before building a screen, open its mockup.

## Product

**Clóset** (working name): Android virtual closet app. The user photographs a garment, the background is removed, and the garments are combined into outfits that are planned by day. Unisex audience: gender is never asked and categories are neutral (Cabeza, Arriba, Abajo, Capas, Calzado, Accesorios).

- No paid hosting for front end, back end or database.
- Installed with an APK, no Play Store.
- Out of scope: user accounts, social features, shopping and a realistic AI fitting room.

## Stack

- React Native with Expo and TypeScript. The app needs a *development build* because background removal uses native code; Expo Go no longer runs it. The `android/` folder is generated: native settings go in `app.json` or `plugins/`.
- SQLite on the phone (`expo-sqlite`), with migrations.
- Images are files in the app storage; only the path goes into the database.
- Background removal with ML Kit Subject Segmentation (on device, offline) through our own Expo module in `modules/background-remover/`.
- Optional photo enhancement: a Cloudflare Worker that calls FLUX.2 klein 4B on Workers AI.

## Architecture

```
Screens -> Services -> Repositories -> SQLite and local files
              |
              |-> Background removal (ML Kit, on device)
              |-> Enhance photo (Cloudflare Worker -> FLUX)
```

- There is no data backend. Validations and rules live in the services.
- Screens never use SQL or SQLite directly.
- Background removal and enhancement sit behind an interface, so the engine can be swapped.
- Without internet only "Mejorar" (enhance) stops working. If it fails or the quota runs out, the garment is saved with the cutout.
- The Worker does not store photos and must limit who calls it and how often. No token or API key goes inside the APK.
- The future web version adds sync on top of the local repository; it does not replace it.

## Photo flow

For now, assume the uploaded photo is already a catalog photo (garment cut out on white): save it as the original and show it as is, in a single version. Color is detected ignoring the white background and can be changed by hand.

From the technical test on: save the original → remove the background and save a transparent PNG → show it centered on white → optionally enhance → the user chooses the version. If the enhanced one is chosen, its background is removed too, so it can be used in outfits. The original is always kept.

## Data and rules

All tables have `id` (UUID as text), `created_at`, `updated_at` and `enabled` (1/0), so they can be synced later without redoing the schema.

| Table | Own fields |
|---|---|
| `categories` | `name`, `sort_order` |
| `garments` | `name`, `category_id`, `color_hex`, `color_name`, `season`, `is_favorite`, `original_photo`, `cutout_photo`, `enhanced_photo`, `active_version` |
| `outfits` | `name`, `occasion` |
| `outfit_garments` | `outfit_id`, `garment_id`, `layer`, `pos_x`, `pos_y`, `scale` |
| `calendar` | `date` (YYYY-MM-DD), `outfit_id` |

- Deletion is soft (`enabled = 0`): outfits that use a deleted garment must not break.
- "Times worn" and "last worn" are calculated from calendar days that have already passed. They are not stored.
- Only one active outfit per date.
- Head and layers are optional in an outfit.
- `pos_x`, `pos_y` and `scale` are reserved for a later collage.

## Design

Minimalist and neutral: the clothes are the only thing with strong color. Background `#F1F2F3`, cards `#FFFFFF`, text and primary button `#14181C`, secondary text `#5A6168`, accent `#2340E0`. Hanken Grotesk 400/500/600. Radii of 14–18 px on controls and cards, 22–28 px on large areas. Minimum touch target 44 px.

Bottom navigation: Clóset, Combinar, Agregar (+), Outfits, Calendario.

## Order of work

1. Closet: base project, migrations, adding garments, grid, filters, detail.
2. Combine and outfits.
3. Calendar and ZIP backup (must restore completely on a clean install).
- Technical test (formerly phase 0): remove the background from 10 real garments (at least 8 usable without retouching), decide whether AI enhancement stays, integrate background removal and apply it to the photos already saved.
4. Worker and "Mejorar" button.
5. Extras: Gemini Flash (send only the cut out garment, never photos with people), collage and web.

## Undecided

Ask before assuming: final name; whether garments in Combinar are separate (as in the mockup) or layered; whether accessories get their own row; whether categories and occasions are fixed or editable; how the app is authorized with the Worker.

The Cloudflare and Gemini quotas in the brief were checked in December 2026: verify them before implementing.

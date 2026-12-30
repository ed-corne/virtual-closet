# Brief: virtual closet app

Working name: **Clóset**
Date: December 30, 2026
Mockups: https://claude.ai/artifact/VitNUUxnzmiryfESfxdnpB

The app interface is in Spanish. Spanish terms in this document are the text shown to the user.

## 1. Summary

Android app to keep your closet on your phone. The person takes a photo of a garment, the app turns it into a catalog photo with a white background, and with those garments the person builds outfits and plans them by day. It is inspired by the digital closet in the movie *Clueless*.

- **First user:** my girlfriend, who uses Android.
- **Audience:** unisex. The app does not ask for gender and uses neutral categories.
- **Main constraint:** no paying for front end, back end or database hosting.

## 2. Scope

### First version

1. Upload a catalog photo of a garment (already cut out, white background). Background removal on the phone is added before phase 4.
2. Optionally enhance the photo with AI.
3. Save, edit, filter and delete garments.
4. Combine garments and save outfits.
5. Assign an outfit to each day in a calendar.
6. Export and import a ZIP backup.

### Later

- Fill in garment data automatically and suggest outfits with Gemini Flash.
- See the garments on top of your own photo, collage style.
- Web version with cloud sync.

### Out of scope

- Realistic AI fitting room.
- User accounts, social features and shopping.
- Publishing on the Play Store. It is installed with an APK.

## 3. Screens

| Screen | What it does |
|---|---|
| Clóset (closet) | Garment grid, count, search and category filters |
| Nueva prenda (new garment) | Single photo for now (Original, Recorte and Mejorada arrive with background removal and enhancement), name, category and detected color (ignoring the white background, editable) |
| Detalle de prenda (garment detail) | Large photo, favorite, times worn, last worn, outfits it appears in and garments it goes with |
| Combinar (combine) | Head, top, bottom and footwear rows changed with arrows; optional layer, random combination and save |
| Outfits | Saved outfits, filtered by occasion: Trabajo (work), Casual, Noche (night) |
| Calendario (calendar) | Month with thumbnails; tapping a day shows the full outfit and lets you change it |

**Categories:** Cabeza (head), Arriba (top), Abajo (bottom), Capas (layers), Calzado (footwear), Accesorios (accessories).

**Rules**

- Head and layers are optional in an outfit.
- The original photo is always kept, even if the enhanced one is chosen.
- "Times worn" and "last worn" are calculated from the calendar days that have already passed. They are not stored separately.
- Deleting a garment is a soft delete, so that outfits using it do not break.

## 4. Design

Minimalist, modern and neutral. The clothes are the only thing with strong color.

| Element | Value |
|---|---|
| Background | `#F1F2F3` |
| Cards | `#FFFFFF` |
| Text and primary button | `#14181C` |
| Secondary text | `#5A6168` |
| Accent | `#2340E0` |
| Typography | Hanken Grotesk 400, 500 and 600 |
| Radii | 14 to 18 px on controls and cards; 22 to 28 px on large areas |
| Minimum touch target | 44 px |

Bottom navigation: Clóset, Combinar, Agregar (add, +), Outfits, Calendario.

## 5. Stack

- **App:** React Native with Expo and TypeScript.
- **Database:** SQLite on the phone, with `expo-sqlite`.
- **Images:** files in the app storage. Only the path goes into the database.
- **Background removal:** ML Kit Subject Segmentation, on the phone and offline. Candidate to connect it: `expo-segmentation` (v0.1.0, not yet tested).
- **AI enhancement:** Cloudflare Worker that calls FLUX.2 klein 4B on Workers AI.

Expo Go does not work for this project because background removal uses native code. A *development build* is required.

## 6. Architecture

```
Screens -> Services -> Repositories -> SQLite and local files
              |
              |-> Background removal (ML Kit, on the phone)
              |-> Enhance photo (Cloudflare Worker -> FLUX)
```

- There is no backend for the data. Validations and rules live in the services.
- Screens never use SQL or SQLite directly.
- Background removal and enhancement sit behind an interface, so the engine can be swapped.
- Without internet, only "Mejorar" (enhance) stops working. Everything else works the same.
- The Worker does not store photos.
- No token or API key goes inside the APK. The Worker must limit who calls it and how often, to protect the quota.

### Photo flow

**For now**, the uploaded photo is assumed to be a catalog photo: garment cut out on a white background.

1. Take or pick the photo.
2. Save it as the original.
3. Show it as is.

**From the technical test on:**

1. Take the photo and save the original.
2. Remove the background and save a transparent PNG.
3. Show the cutout centered on white.
4. If the person taps "Mejorar", send the photo to the Worker and show the result.
5. The person chooses which version to use.
6. If the enhanced one was chosen, remove its background too, so it can be used in outfits.

## 7. Data model

All tables have `id` (UUID, text), `created_at`, `updated_at` and `enabled` (1 or 0). This allows syncing later without redoing the schema.

| Table | Own fields |
|---|---|
| `categories` | `name`, `sort_order` |
| `garments` | `name`, `category_id`, `color_hex`, `color_name`, `season`, `is_favorite`, `original_photo`, `cutout_photo`, `enhanced_photo`, `active_version` |
| `outfits` | `name`, `occasion` |
| `outfit_garments` | `outfit_id`, `garment_id`, `layer`, `pos_x`, `pos_y`, `scale` |
| `calendar` | `date` (YYYY-MM-DD), `outfit_id` |

A single active outfit per date in the first version. `pos_x`, `pos_y` and `scale` are ready for the collage.

## 8. Costs and limits

Data checked on December 29 and 30, 2026. Review it before implementing.

| Service | Cost | Limit |
|---|---|---|
| SQLite and ML Kit | Free | No usage limit |
| Cloudflare Workers AI | Free | 10,000 neurons per day, about 79 photos of 1024 x 1024 (estimate) |
| Gemini Flash, optional | Free for text and photo analysis | Does not generate images; Google may use what is sent to improve its products |

If Gemini is used, send only the cut out garment, never photos with people in them.

## 9. Risks

| Risk | What to do |
|---|---|
| Background removal fails with lace, straps or garments the same color as the background | Test with real garments before building; suggest a contrasting background |
| The AI changes logos, prints or shades | Keep the original and let the person choose |
| ML Kit Subject Segmentation is in beta and the Expo library is very new | Isolate them behind an interface |
| The phone is lost and the data with it | ZIP backup from the first version |
| The Cloudflare free quota changes | The app works fully with background removal only |

## 10. Phased plan

**Phase 1. Closet**
Base project, database with migrations, adding garments, grid, filters and detail.
*Done when:* a garment can be added without internet and is still there after restarting the app.

**Phase 2. Outfits**
Combine screen, save, list and edit outfits.
*Done when:* an outfit is built and saved, with or without head and layer.

**Phase 3. Calendar and backup**
Outfit per day, usage history, ZIP export and import.
*Done when:* a backup is fully restored on a clean install.

**Technical test (formerly phase 0)**
Remove the background from 10 real garments (black, white, lace, straps, footwear, cap) and enhance 5 to 10 with FLUX. Integrate background removal and apply it to the photos already saved.
*Done when:* at least 8 of 10 cutouts are usable without retouching and it has been decided whether AI enhancement stays.

**Phase 4. AI enhancement**
Cloudflare Worker and "Mejorar" button, with error and exhausted quota handling.
*Done when:* if the service fails, the person can save the garment with the cutout.

**Phase 5. Extras**
Autofill and suggestions with Gemini, collage on your own photo and web version.

## 11. Growing to web

The browser cannot read the database on the phone, so the web needs an API and a cloud database. Options with a free plan: Cloudflare (D1 and R2) or Supabase, which pauses projects after a week without activity. The local repository stays and sync is added.

## 12. To be decided

- Final name of the app.
- In Combine, separate garments as in the mockup, or layered like a worn outfit?
- Will accessories have their own row in Combine?
- Are categories and occasions fixed, or can the person create their own?
- How the app is authorized with the Worker.

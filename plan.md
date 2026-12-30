# Plan: postpone background removal

Status: approved.

Until the technical test, assume the uploaded photo is already a catalog photo: garment cut out on a white background. The app saves it and shows it as is. The test moves to just before phase 4 and includes adding background removal.

## `brief (2).md`

- Line 21: "Upload a catalog photo of a garment (already cut out, white background)." Background removal is noted as added before phase 4.
- Line 45: a single version of the photo for now; the three versions arrive with background removal and enhancement. Color is still detected, ignoring the white background, and can be changed by hand.
- Lines 103-110: split the photo flow into "for now" (pick or take a catalog photo, save it as the original, show it) and "from the technical test on" (current steps).
- Lines 150-152: move phase 0 to just before phase 4 (line 166), renamed "Technical test (formerly phase 0)". Add "integrate background removal and apply it to the photos already saved". Phases 1 to 5 keep their numbers.

## `CLAUDE.md`

- Line 57: note that the development build becomes mandatory when background removal is added.
- Line 81: same split of the photo flow as in the brief.
- Lines 109-113: move the technical test between phase 3 and phase 4.

## Commit

- Message: "Postpone background removal until before phase 4"
- Push to `origin/main`.

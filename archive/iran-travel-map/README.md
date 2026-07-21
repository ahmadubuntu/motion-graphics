# Archive: Iran Travel Map

Backup of the **IranTravel** motion graphic (zoom into Iran → bicycle route Tehran → Isfahan).

## Contents

```
src/compositions/IranTravel/   # Composition + visuals
src/data/iranMap.ts            # Province SVG path data
public/maps/iran.svg           # Source SVG
preview/                       # Still frames
```

## Restore into the active project

```bash
# From repo root
cp -R archive/iran-travel-map/src/compositions/IranTravel src/compositions/
mkdir -p src/data public/maps
cp archive/iran-travel-map/src/data/iranMap.ts src/data/
cp archive/iran-travel-map/public/maps/iran.svg public/maps/
```

Then register `IranTravel` again in `src/Root.tsx` (see git history for the Composition block).

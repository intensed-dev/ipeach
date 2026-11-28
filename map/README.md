# iPeach Maps — Leonida Navigator

A GTA VI-inspired, real-world map interface for South Florida. This is a fan-made visual recreation and is not affiliated with Rockstar Games or Take-Two Interactive.

## Open

Open `index.html` through GitHub Pages or any static web server. The page lives at `/map/`. There is no build step, package manager, account, API key, or backend required.

## Stack and data sources

- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) renders the interactive vector map. Version 6 is loaded as an ES module from jsDelivr, with UNPKG as a runtime fallback; matching CSS is included from both CDNs.
- [Maptoolkit Community](https://www.maptoolkit.org/) supplies OpenStreetMap-based vector tiles and styles. The standard styles are available without an API key or sign-up.
- [OpenStreetMap Overpass API](https://overpass-api.de/) loads nearby restaurants, cafés, clothing shops, fuel stations, auto services, nightlife and landmarks. Food places are queried separately with their own result limit so busy cities do not crowd them out. A second public Overpass endpoint is used as a fallback.
- [Nominatim](https://nominatim.org/) provides one-shot, user-submitted city/address search (for example, Berlin). Search is submitted only when Enter is pressed; results are cached and requests are throttled to respect the public service policy.
- [Font Awesome](https://fontawesome.com/) supplies category icons.

## Map styles and attribution

The map starts with Maptoolkit's Street style, a 60° camera pitch and a tilted bearing. Street and Summer styles support the style-provided 3D building scene; Dark remains available as an alternative style. Keep the Maptoolkit logo and both linked credits visible: © Maptoolkit and © OpenStreetMap. Maptoolkit Community is a shared, best-effort service with a community license; review its current terms before deploying beyond eligible hobby and open-source use.

## Data and privacy

Map tiles and place results are requested directly from their providers by the browser. The app has no backend. On first load, it requests browser geolocation once; coordinates are used only to center the current map and are not stored. If permission is denied or location is unavailable, the map stays in Vice City. The location button repeats this one-time request. Place search is based on the visible map bounds and only runs after zooming in. Overpass is a shared community service, so requests may occasionally be delayed or unavailable.

## Search and location

Enter a city or address and press Enter to move the map there. Nearby POIs are then loaded for that viewport. The geocoder is not used for autocomplete. Nominatim is a shared community service; this app limits requests to explicit user searches, caches results for the current page session and waits at least 1.1 seconds between uncached requests. See the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).

## Mobile layout

The places panel becomes a touch-friendly bottom sheet in portrait phone layouts and a side panel in compact landscape layouts. Controls account for device safe areas, use larger touch targets, and support Escape / tap-on-map dismissal.

## Notes

- The basemap represents real South Florida; the GTA-inspired region labels are approximate creative references, not official in-game coordinates.
- This is an independent fan project. GTA and related names belong to their respective owners.


## Map marker and mobile performance notes

POI markers are compact, category-colored rounded squares with dark icons, centered on their OpenStreetMap coordinates. Search and category filtering reuse existing marker elements instead of rebuilding the entire marker layer on every keystroke. On mobile, the places panel uses a compositor-friendly slide transition and avoids blurring the map behind the sheet.

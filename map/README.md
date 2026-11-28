# iPeach Maps — Leonida Navigator

A GTA VI-inspired, real-world map interface for South Florida. This is a fan-made visual recreation and is not affiliated with Rockstar Games or Take-Two Interactive.

## Open

Open `index.html` through GitHub Pages or any static web server. The page lives at `/map/`. There is no build step, package manager, account, API key, or backend required.

## Stack and data sources

- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) renders the interactive vector map. Version 6 is loaded as an ES module from jsDelivr, with UNPKG as a runtime fallback; matching CSS is included from both CDNs.
- [Maptoolkit Community](https://www.maptoolkit.org/) supplies OpenStreetMap-based vector tiles and styles. The standard styles are available without an API key or sign-up.
- [OpenStreetMap Overpass API](https://overpass-api.de/) loads nearby restaurants, cafés, clothing shops, fuel stations, auto services, nightlife and landmarks. A second public Overpass endpoint is used as a fallback.
- [Font Awesome](https://fontawesome.com/) supplies category icons.

## Map styles and attribution

The map uses Maptoolkit's dark, summer and street styles. Keep the Maptoolkit logo and both linked credits visible: © Maptoolkit and © OpenStreetMap. Maptoolkit Community is a shared, best-effort service with a community license; review its current terms before deploying beyond eligible hobby and open-source use.

## Data and privacy

Map tiles and place results are requested directly from their providers by the browser. The app has no backend and does not request device geolocation. Place search is based on the visible map bounds and only runs after zooming in. Overpass is a shared community service, so requests may occasionally be delayed or unavailable.

## Mobile layout

The places panel becomes a touch-friendly bottom sheet in portrait phone layouts and a side panel in compact landscape layouts. Controls account for device safe areas, use larger touch targets, and support Escape / tap-on-map dismissal.

## Notes

- The basemap represents real South Florida; the GTA-inspired region labels are approximate creative references, not official in-game coordinates.
- This is an independent fan project. GTA and related names belong to their respective owners.

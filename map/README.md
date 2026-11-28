# iPeach Maps — Leonida Navigator

A GTA VI-inspired, real-world map interface for South Florida. This is a fan-made visual recreation and is not affiliated with Rockstar Games or Take-Two Interactive.

## Open

Open `index.html` through GitHub Pages or any static web server. There is no build step, package manager, account, API key, or backend required.

## Stack

- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) renders the interactive vector map.
- [Maptoolkit Community](https://www.maptoolkit.org/) supplies OpenStreetMap-based vector tiles and styles. Normal use requires no API key or sign-up.
- [OpenStreetMap Overpass API](https://overpass-api.de/) loads nearby restaurants, cafés, clothing shops, fuel stations, auto shops, nightlife and landmarks.
- [Font Awesome](https://fontawesome.com/) supplies category icons.

## Map styles and attribution

The map uses Maptoolkit's dark, summer and street styles. Keep the Maptoolkit logo and both linked credits visible: © Maptoolkit and © OpenStreetMap. The community service is intended for hobby and other eligible projects; review its current terms before deploying beyond that scope.

## Data and privacy

Map tiles and place results are requested directly from their providers by the browser. The app has no backend and does not request device geolocation. Place search is based on the visible map bounds. Overpass is a shared community service, so requests may occasionally be delayed or unavailable.

## Notes

- The basemap represents real South Florida; the GTA-inspired region labels are approximate creative references, not official in-game coordinates.
- This is an independent fan project. GTA and related names belong to their respective owners.

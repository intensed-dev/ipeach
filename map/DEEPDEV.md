# DEEPDEV — iPeach Maps

Change log for iterative development. Version format: `PROMPT.WIEDERHOLUNG`.

## Prompt 2 — Mobile optimization and MapLibre loading

### 2.1 — Diagnose the MapLibre loader
- **Change:** Identified that MapLibre GL JS v6 is distributed as an ES module; the previous page expected a classic-script global (`window.maplibregl`).
- **Review:** The old global-variable check was incompatible with the v6 CDN distribution.
- **Verification:** Compared implementation against official MapLibre CDN instructions and Maptoolkit's minimum-version guidance.

### 2.2 — Replace the classic-script dependency
- **Change:** Removed the obsolete `maplibre-gl.js` script tag and added a dynamic ES-module loader for pinned v6.16.0.
- **Review:** The module's `Map`, `Marker`, and `Popup` exports are validated before initialization.
- **Verification:** JavaScript syntax parsed in V8; static checks confirm dynamic import and required exports.

### 2.3 — Add a second CDN path
- **Change:** jsDelivr is the primary module and stylesheet source; UNPKG is the fallback module and stylesheet source.
- **Review:** A failed primary import no longer prevents trying the second CDN.
- **Verification:** Static checks confirm both pinned module URLs and both CSS links. Live CDN failover was not browser-tested.

### 2.4 — Improve map loading feedback
- **Change:** The loading panel remains visible while the module is imported and the map engine initializes; the terminal error explains that both CDN sources failed.
- **Review:** Successful imports never show the former `MAP LIBRARY UNAVAILABLE` message.
- **Verification:** Static checks confirm the obsolete message and global dependency are absent.

### 2.5 — Convert the mobile places panel to a bottom sheet
- **Change:** Portrait phone layouts now use a full-width bottom sheet with a drag-handle visual, rounded top corners, and bounded dynamic viewport height.
- **Review:** The map remains visible behind the panel and the sheet does not consume the full horizontal map area.
- **Verification:** CSS contract checks confirm the bottom-sheet transform and dynamic viewport sizing.

### 2.6 — Add mobile dismissal and backdrop behavior
- **Change:** Added a dedicated close button, dimmed backdrop, map-tap dismissal, and Escape-key dismissal. The toggle's `aria-expanded` state stays synchronized.
- **Review:** The panel can be opened and closed without relying on the desktop sidebar interaction.
- **Verification:** Static checks confirm all dismissal handlers and state attributes.

### 2.7 — Increase touch target sizes
- **Change:** Enlarged mobile map controls, category chips, list rows, refresh control, and POI markers.
- **Review:** Touch targets are more forgiving on narrow screens while retaining desktop dimensions.
- **Verification:** CSS checks confirm 40px controls and 48px place rows.

### 2.8 — Respect mobile safe areas
- **Change:** Added safe-area insets for the top bar, sidebar, footer, and map credits.
- **Review:** Layout accounts for notches, rounded screen corners, and home-indicator areas.
- **Verification:** CSS checks confirm safe-area inset rules.

### 2.9 — Add compact landscape behavior
- **Change:** Short landscape screens use a left-side overlay panel instead of the portrait bottom sheet.
- **Review:** This prevents a bottom sheet from obscuring most of the usable map height.
- **Verification:** CSS checks confirm the landscape/short-viewport media query.

### 2.10 — Refine narrow-screen map overlays
- **Change:** Repositioned map tools, constrained style selector and credits, and adjusted status text for narrow devices.
- **Review:** Overlay elements have explicit width constraints at 320–380px.
- **Verification:** CSS checks confirm narrow-screen breakpoints and constrained controls.

### 2.11 — Preserve accessibility and reduced-motion preferences
- **Change:** Kept visible focus styling, accessible close labels, live status output, and reduced-motion overrides for the new sheet.
- **Review:** Mobile interaction retains keyboard dismissal and focus visibility.
- **Verification:** Static checks confirm reduced-motion rules and Escape handling.

### 2.12 — Update project documentation and final review
- **Change:** README documents ES-module CDN loading, fallback behavior, and mobile interaction modes.
- **Review:** Rechecked HTML references, JavaScript syntax, CSS breakpoints, and obsolete global-loader references.
- **Verification:** 13/13 static checks passed. No package build is configured or required. Browser rendering, live CDN fetch, and live map tile rendering were not available in this run.

### 2.13 — Correct backdrop dismissal targeting
- **Change:** Added a workspace-level click handler so tapping the dimmed backdrop closes the mobile places sheet; the map-canvas dismissal remains as a second path.
- **Review:** The backdrop is a pseudo-element above the map, so a map-only click handler could not reliably receive backdrop taps.
- **Verification:** JavaScript syntax passed; all 27 static DOM lookups resolve to existing HTML IDs; backdrop, map-tap, and ESM loader checks passed.

## Prompt 3 — POI icons, worldwide search, 3D and live location

### 3.1 — Add a Font Awesome CDN fallback
- **Change:** Added jsDelivr's Font Awesome Free stylesheet as a second source beside cdnjs.
- **Review:** If one stylesheet host fails, the other can still provide the icon font.
- **Verification:** Both stylesheet links are present in the HTML.

### 3.2 — Harden POI icon font rendering
- **Change:** Explicitly set the Font Awesome 6/5 Free font family and solid weight for POI and list glyphs.
- **Review:** Marker glyphs no longer depend solely on inherited font styling.
- **Verification:** CSS checks confirm explicit family, weight and food marker rules.

### 3.3 — Improve food marker affordance
- **Change:** Added a dedicated food glyph sizing rule and marker title text for screen readers and pointer hover.
- **Review:** Food POIs use the existing utensils glyph with a visible title/accessible name.
- **Verification:** HTML/JS/CSS static assertions passed.

### 3.4 — Prioritize restaurant results in Overpass
- **Change:** Restaurant, café, fast-food, food-court, ice-cream, biergarten and bakery features are queried separately with their own 350-result cap. Other POIs receive a separate 350-result query.
- **Review:** A combined 200-result cap could crowd food places out in dense urban areas.
- **Verification:** Query string and classification checks passed. Live Overpass response was not tested.

### 3.5 — Add worldwide geocoding
- **Change:** Added Nominatim search for city/address queries and fit-to-result bounds, including fallback to a center/zoom when bounds are missing.
- **Review:** Search now changes the actual map location rather than only filtering the currently loaded POIs.
- **Verification:** Static checks confirm endpoint, search flow and coordinate validation.

### 3.6 — Submit search only on Enter
- **Change:** Added Enter-key submission to the existing search field; local POI filtering remains available while typing.
- **Review:** No autocomplete requests are sent to the public Nominatim service.
- **Verification:** Event-handler checks passed.

### 3.7 — Make the 3D map the default
- **Change:** Defaulted to Maptoolkit Street style with a 60° pitch, -17.6° bearing and a city-level starting zoom. Reset orientation preserves the 3D camera.
- **Review:** Street and Summer styles support Maptoolkit's built-in 3D scene; Dark remains optional.
- **Verification:** Default style, pitch, bearing and reset checks passed. Actual 3D tile rendering was not browser-tested.

### 3.8 — Reload POIs after moving to a search result
- **Change:** Reset the visible-bounds cache and fetch throttle when a geocoded destination is selected.
- **Review:** Old results from Vice City must not block a fresh query for Berlin or another city.
- **Verification:** Static state-reset checks passed; live Overpass requests were not tested.

### 3.9 — Add one-shot device geolocation
- **Change:** Request browser geolocation once on map load and from the location button. The app uses the coordinates only for map centering; denial or failure leaves Vice City as fallback.
- **Review:** No continuous tracking or persistent storage is used.
- **Verification:** Static checks confirm success and fallback paths. Actual permission behavior requires a browser/device test.

### 3.10 — Update map labels and controls
- **Change:** Updated location button text, search hint, style selector, destination label and 3D orientation control.
- **Review:** UI now describes global search, current location and 3D view rather than only Miami.
- **Verification:** DOM references and labels checked.

### 3.11 — Document geocoder policy and data handling
- **Change:** README documents Nominatim attribution, explicit-submit-only searches, in-session cache, request throttling, geolocation and no-storage behavior.
- **Review:** Public Nominatim has a strict usage policy; the implementation avoids autocomplete and throttles uncached searches.
- **Verification:** Documentation checks passed.

### 3.12 — Move the development log into the map project
- **Change:** This log is now stored at `map/DEEPDEV.md`; the former root-level `DEEPDEV.md` is removed.
- **Review:** Prompt history stays alongside the project it describes.
- **Verification:** The new file is created and the old path is deleted after successful creation.

### 3.13 — Final static review
- **Change:** Rechecked JavaScript syntax, geocoder flow, POI query split, icon font styles, 3D defaults, geolocation fallback and all HTML ID references.
- **Review:** Confirmed the search field can submit a destination and no obsolete Miami-only locate handler remains.
- **Verification:** 13/13 pre-write static checks passed; 29 DOM lookups checked. Browser rendering, real geolocation permission, live Nominatim and Overpass requests, and actual 3D tile rendering were not available during this run.

### 3.14 — Preserve searched destination labels and useful city zoom
- **Change:** Search results now fly to a zoom level based on Nominatim's result type (city, town, state or country). The map readout retains the selected destination label instead of incorrectly replacing every northern-hemisphere result with "VICE CITY AREA".
- **Review:** The earlier latitude-only label logic mislabeled Berlin as Vice City after map movement; fitting large city bounding boxes could also zoom too far out to show 3D buildings.
- **Verification:** JavaScript syntax passed; city/country zoom, stable location labels and all static DOM IDs passed review checks.


## Prompt 4 — Mobile responsiveness and map POI marker redesign

### 3.15 — Keep map marker instances between searches
- **Change:** Split marker creation from marker filtering. Existing map markers are retained while the search/category filter changes.
- **Review:** The previous input handler removed and re-created every MapLibre DOM marker on every keystroke, which was unnecessarily expensive on phones.
- **Verification:** Marker creation is isolated in rebuildMarkers(); filtering only toggles existing elements.

### 3.16 — Batch live search rendering to animation frames
- **Change:** Search input schedules one filter/list update per animation frame and cancels superseded pending updates.
- **Review:** Rapid typing no longer queues repeated synchronous marker/list work within the same frame.
- **Verification:** The input handler uses scheduleFilterRender() and the callback resets its frame handle.

### 3.17 — Anchor POI markers at their actual coordinates
- **Change:** Map POI markers now use the MapLibre center anchor instead of bottom.
- **Review:** The square marker is centered over the mapped OSM point/building location rather than hanging below it.
- **Verification:** POI markers use anchor: center.

### 3.18 — Redesign POI pins as rounded squares
- **Change:** Replaced circular pins with compact rounded-square markers, subtle borders and layered shadows.
- **Review:** The new shape follows the supplied inspo map reference more closely while remaining readable at normal map zoom.
- **Verification:** CSS contains compact square dimensions, rounded corners and a contrast border.

### 3.19 — Use category colors with black glyphs
- **Change:** Added distinct muted category backgrounds and forced Font Awesome glyphs to near-black.
- **Review:** Category remains recognizable by color while the glyph has consistent contrast across marker types.
- **Verification:** All six category classes have explicit fills and the marker icon color is explicitly dark.

### 3.20 — Reduce marker visual weight
- **Change:** Reduced desktop marker size to 25px and mobile size to 26px, with restrained hover scaling.
- **Review:** Pins should feel like map POIs rather than large floating action buttons.
- **Verification:** CSS dimensions and hover/focus states checked.

### 3.21 — Move the mobile sheet with a compositor-friendly transform
- **Change:** Replaced the mobile sheet's 2D translate with translate3d and a shorter easing transition.
- **Review:** The sheet animation can be composited without repeatedly recalculating its layout position.
- **Verification:** CSS checks confirm both closed and open states use 3D transforms.

### 3.22 — Remove expensive backdrop blur from the mobile sheet overlay
- **Change:** Removed backdrop filtering from the full-screen mobile dimmer.
- **Review:** Blurring the map beneath a large overlay adds unnecessary GPU work during sheet movement.
- **Verification:** Mobile override disables both standard and WebKit backdrop filters.

### 3.23 — Isolate the moving sheet and refine search focus
- **Change:** Added paint/layout containment and backface handling to the mobile sheet, plus a restrained focus state for the search field.
- **Review:** The sheet has a clearer visual focus without introducing another full-screen blur effect.
- **Verification:** CSS contains containment, backface and focus-state rules; reduced-motion behavior remains respected.

### 3.24 — Final static review
- **Change:** Rechecked marker lifecycle, list-to-marker lookup, filter scheduling, CSS category palette, mobile sheet states and project documentation.
- **Review:** Filtering must not create duplicate markers, and list selection must still open the matching POI popup.
- **Verification:** JavaScript syntax and static contracts are checked after the GitHub updates. Browser animation smoothness and live map rendering still require a real-device test.


## Prompt 5 — Release identity and native map POI rendering

### 4.1 — Diagnose DOM marker desynchronization
- **Change:** Identified that POIs were rendered as independent HTML MapLibre Marker elements.
- **Review:** DOM markers are separate overlay nodes; their rendering and fixed CSS dimensions did not provide the requested map-native scaling behavior.
- **Verification:** Confirmed the old implementation created one DOM Marker per place and styled marker dimensions in CSS.

### 4.2 — Replace DOM markers with a GeoJSON source
- **Change:** POIs now live in a single MapLibre GeoJSON source and are drawn by a native symbol layer.
- **Review:** The map renderer now owns coordinate projection, placement, redraw and zoom transforms.
- **Verification:** Static checks confirm the source and symbol layer are created and updated from the current place collection.

### 4.3 — Draw category icon sprites for the map renderer
- **Change:** Added six canvas-generated sprites with category-colored rounded-square backgrounds and dark vector glyphs.
- **Review:** This removes the map's dependency on HTML overlays and Font Awesome font loading for map pins.
- **Verification:** Each category image is registered with MapLibre at pixel ratio 2 and reused by the symbol layer.

### 4.4 — Scale POI symbols with map zoom
- **Change:** Added a continuous zoom interpolation for native symbol icon size, from compact neighborhood-scale markers to larger close-up markers.
- **Review:** Marker size now follows the map camera rather than remaining a fixed CSS pixel size.
- **Verification:** The symbol layer's icon-size layout property uses a linear zoom interpolation with four stops.

### 4.5 — Keep POI interactions and filters on the native layer
- **Change:** Search/category filtering updates GeoJSON source data; map clicks resolve feature IDs to the existing place record and open a popup.
- **Review:** No marker DOM tree is created or destroyed during filtering or map movement.
- **Verification:** Static checks confirm source updates, layer click handling, cursor affordance and list-to-popup behavior.

### 4.6 — Restore POI symbols after map style changes
- **Change:** Re-adds sprite images, source and symbol layer after each MapLibre style load, then repopulates current POIs.
- **Review:** MapLibre removes custom sources/layers when a style is replaced; the app must restore them explicitly.
- **Verification:** Both initial map load and style.load invoke the idempotent layer setup routine.

### 4.7 — Introduce compact release identifiers
- **Change:** Added the NNN-HHHH version format: monotonic three-digit release sequence plus four-digit FNV-1a checksum.
- **Review:** This is intentionally distinct from semantic major.minor.patch versioning and provides a compact build identity.
- **Verification:** VERSIONING.md documents the canonical hash inputs, normalization rule, increment rule and release history.

### 4.8 — Replace the live-data footer label
- **Change:** The status bar now displays the current iPeach release identifier instead of MAP DATA LIVE.
- **Review:** The version is populated from the same SITE_VERSION constant used for the app release.
- **Verification:** HTML contains the version target and app initialization assigns the release ID.

### 4.9 — Remove obsolete DOM marker styling
- **Change:** Removed POI DOM marker sizing and category CSS that no longer applies to native map symbols.
- **Review:** Prevents stale CSS from implying or accidentally reviving the old marker approach; list icons remain styled independently.
- **Verification:** No active .poi-marker style rules are required by the map renderer.

### 4.10 — Final implementation review
- **Change:** Rechecked source/layer lifecycle, image registration, zoom interpolation, style replacement recovery, popups, footer binding and version checksum inputs.
- **Review:** The release ID is calculated from canonical source files with version placeholders normalized to avoid a self-referential hash.
- **Verification:** JavaScript syntax, HTML IDs, native layer contracts and checksum reproducibility are checked after GitHub writes. Live map rendering and touch/zoom behavior still require browser/device testing.


### 4.11 — Prevent duplicate interaction listeners after style changes
- **Change:** Bind native POI click and hover listeners only once, even though the source, sprites and layer are recreated after a map style change.
- **Review:** Re-registering delegated layer listeners on every style reload could invoke the same popup handler multiple times.
- **Verification:** Static check confirms listener registration is guarded by a persistent state flag.

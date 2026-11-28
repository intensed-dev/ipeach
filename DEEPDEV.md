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

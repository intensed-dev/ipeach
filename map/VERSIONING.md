# iPeach Maps — Versioning

## Release identifier

The website uses the format `NNN-HHHH`, for example `001-8019`.

- `NNN` is a zero-padded, monotonically increasing release sequence. Increase it by exactly one for each published website release.
- `HHHH` is the first four hexadecimal digits of a 32-bit FNV-1a checksum, shown in uppercase.
- The checksum is calculated from the exact JavaScript string contents (UTF-16 code units) of `map/app.js`, `map/styles.css`, and `map/index.html`, concatenated in that order with a newline between files.
- Before hashing, replace the value of `SITE_VERSION` in `app.js` and the visible version text in `index.html` with the literal `__SITE_VERSION__`. This avoids a circular checksum.
- The current release ID is stored in both locations and displayed in the status bar. The same value must be recorded here under **Release history**.

This is an application release identifier, not a semantic-version compatibility promise. It is intentionally compact and changes when the shipped app, styles, or page markup changes.

## Release history

| Release | Notes |
| --- | --- |
| `001-9774` | Native MapLibre POI symbol layer, zoom-aware marker scaling, and version display |

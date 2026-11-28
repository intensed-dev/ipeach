(() => {
  "use strict";

  const SITE_VERSION = "001-8019";
  const MAP_STYLES = {
    dark: "https://styles.maptoolkit.org/dark.json",
    summer: "https://styles.maptoolkit.org/summer.json",
    street: "https://styles.maptoolkit.org/street.json"
  };
  const DEFAULT_CENTER = [-80.1918, 25.7617]; // Vice City fallback
  const DEFAULT_ZOOM = 12.8;
  const DEFAULT_PITCH = 60;
  const DEFAULT_BEARING = -17.6;
  const GEOCODER_URL = "https://nominatim.openstreetmap.org/search";
  const OVERPASS_ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  const CATEGORY_META = {
    food: { label: "Food & cafés", icon: "fa-utensils" },
    clothing: { label: "Clothing", icon: "fa-shirt" },
    fuel: { label: "Fuel stop", icon: "fa-gas-pump" },
    auto: { label: "Auto shop", icon: "fa-wrench" },
    nightlife: { label: "Nightlife", icon: "fa-martini-glass" },
    sights: { label: "Landmark", icon: "fa-camera" }
  };
  const REGION_LABELS = [
    { name: "VICE CITY", coordinates: [-80.1918, 25.7617] },
    { name: "PORT GELLHORN", coordinates: [-80.875, 26.15] },
    { name: "GRASSRIVERS", coordinates: [-80.58, 25.43] },
    { name: "LEONIDA KEYS", coordinates: [-80.52, 24.9] },
    { name: "AMBROSIA", coordinates: [-80.35, 26.42] }
  ];
  let maplibregl = null;

  async function loadMapLibrary() {
    const sources = [
      "https://cdn.jsdelivr.net/npm/maplibre-gl@6.16.0/dist/maplibre-gl.mjs",
      "https://unpkg.com/maplibre-gl@6.16.0/dist/maplibre-gl.mjs"
    ];
    let lastError = null;
    for (const source of sources) {
      try {
        const library = await import(source);
        if (typeof library.Map !== "function" || typeof library.Marker !== "function" || typeof library.Popup !== "function") {
          throw new Error("The downloaded MapLibre module is incomplete.");
        }
        return library;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError || new Error("MapLibre could not be loaded from the available CDNs.");
  }

  const state = { map: null, regionMarkers: [], places: [], activeCategory: "all", search: "", lastFetch: 0, requestTimer: null, toastTimer: null, currentBoundsKey: null, activeController: null, requestSequence: 0, styleFallbackTried: false, locationLabel: "VICE CITY AREA", geocodeCache: new Map(), lastGeocodeAt: 0, geocodeBusy: false, filterFrame: 0, poiEventsBound: false };
  const $ = (id) => document.getElementById(id);
  const elements = {
    version: $("site-version"),
    list: $("places-list"), count: $("places-count"), search: $("place-search"),
    loading: $("map-loading"), toast: $("map-toast"), status: $("data-status"),
    coordinates: $("coordinate-readout"), zoom: $("zoom-readout"), area: $("map-area")
  };

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("visible"), 2800);
  }

  function setStatus(message) { elements.status.textContent = message.toUpperCase(); }
  if (elements.version) elements.version.textContent = SITE_VERSION;

  function classify(tags = {}) {
    if (["clothes", "fashion", "shoes", "boutique", "department_store"].includes(tags.shop)) return "clothing";
    if (tags.amenity === "fuel") return "fuel";
    if (tags.amenity === "car_repair" || tags.shop === "car_repair" || tags.amenity === "car_wash" || tags.amenity === "car_rental" || tags.shop === "car") return "auto";
    if (tags.amenity === "nightclub" || tags.amenity === "bar" || tags.amenity === "pub") return "nightlife";
    if (tags.tourism === "attraction" || tags.tourism === "museum" || tags.tourism === "viewpoint") return "sights";
    if (["restaurant", "cafe", "fast_food", "food_court", "ice_cream", "biergarten", "bakery"].includes(tags.amenity)) return "food";
    return null;
  }

  function placeName(tags, fallback) {
    return tags.name || tags.brand || tags.operator || fallback;
  }

  function makePopup(place) {
    const wrapper = document.createElement("div");
    const title = document.createElement("div");
    const meta = document.createElement("div");
    title.className = "popup-title";
    meta.className = "popup-meta";
    title.textContent = place.name;
    meta.textContent = CATEGORY_META[place.category].label;
    wrapper.append(title, meta);
    return wrapper;
  }

  const POI_SOURCE_ID = "ipeach-pois";
  const POI_LAYER_ID = "ipeach-poi-icons";
  const POI_ICON_COLORS = {
    food: "#f1d5a9",
    clothing: "#d9c8ef",
    fuel: "#b9dce8",
    auto: "#efc4a8",
    nightlife: "#efbfd0",
    sights: "#c9dfb9"
  };

  function drawPoiIcon(category) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    context.fillStyle = POI_ICON_COLORS[category] || "#f1d5a9";
    context.beginPath();
    context.roundRect(3, 3, 58, 58, 13);
    context.fill();
    context.strokeStyle = "#111713";
    context.fillStyle = "#111713";
    context.lineWidth = 5;
    context.lineCap = "round";
    context.lineJoin = "round";

    if (category === "food") {
      context.beginPath();
      context.moveTo(20, 13); context.lineTo(20, 32); context.moveTo(14, 13); context.lineTo(14, 23);
      context.moveTo(26, 13); context.lineTo(26, 23); context.moveTo(20, 32); context.lineTo(20, 51);
      context.moveTo(43, 13); context.bezierCurveTo(34, 20, 36, 34, 43, 35); context.lineTo(43, 51);
      context.stroke();
    } else if (category === "clothing") {
      context.beginPath(); context.moveTo(23, 15); context.lineTo(13, 21); context.lineTo(7, 34);
      context.lineTo(17, 39); context.lineTo(21, 33); context.lineTo(21, 51); context.lineTo(43, 51);
      context.lineTo(43, 33); context.lineTo(47, 39); context.lineTo(57, 34); context.lineTo(51, 21);
      context.lineTo(41, 15); context.quadraticCurveTo(32, 27, 23, 15); context.stroke();
    } else if (category === "fuel") {
      context.strokeRect(13, 13, 27, 39);
      context.strokeRect(18, 19, 17, 11);
      context.beginPath(); context.moveTo(40, 23); context.lineTo(48, 28); context.lineTo(48, 43);
      context.quadraticCurveTo(48, 48, 54, 46); context.lineTo(54, 30); context.stroke();
    } else if (category === "auto") {
      context.beginPath(); context.moveTo(45, 13); context.arc(43, 21, 10, -1.2, 1.8);
      context.lineTo(26, 39); context.lineTo(21, 34); context.lineTo(38, 17);
      context.stroke();
      context.beginPath(); context.arc(18, 45, 8, 0, Math.PI * 2); context.stroke();
    } else if (category === "nightlife") {
      context.beginPath(); context.moveTo(13, 14); context.lineTo(51, 14); context.lineTo(33, 35);
      context.lineTo(33, 49); context.moveTo(23, 51); context.lineTo(43, 51); context.stroke();
      context.beginPath(); context.moveTo(23, 25); context.lineTo(43, 25); context.stroke();
    } else {
      context.strokeRect(10, 20, 44, 30);
      context.beginPath(); context.arc(32, 35, 9, 0, Math.PI * 2); context.stroke();
      context.beginPath(); context.moveTo(17, 20); context.lineTo(22, 14); context.lineTo(40, 14); context.lineTo(45, 20); context.stroke();
      context.fillRect(45, 25, 4, 4);
    }
    return context.getImageData(0, 0, 64, 64);
  }

  function makePoiFeatureCollection(places) {
    return {
      type: "FeatureCollection",
      features: places.map((place) => ({
        type: "Feature",
        id: place.id,
        properties: { id: place.id, name: place.name, category: place.category },
        geometry: { type: "Point", coordinates: place.coordinates }
      }))
    };
  }

  function addPoiLayers() {
    if (!state.map.isStyleLoaded()) return;
    Object.keys(POI_ICON_COLORS).forEach((category) => {
      const imageId = `poi-${category}`;
      if (!state.map.hasImage(imageId)) state.map.addImage(imageId, drawPoiIcon(category), { pixelRatio: 2 });
    });
    if (!state.map.getSource(POI_SOURCE_ID)) {
      state.map.addSource(POI_SOURCE_ID, { type: "geojson", data: makePoiFeatureCollection(state.places) });
    }
    if (!state.map.getLayer(POI_LAYER_ID)) {
      state.map.addLayer({
        id: POI_LAYER_ID,
        type: "symbol",
        source: POI_SOURCE_ID,
        layout: {
          "symbol-placement": "point",
          "icon-image": ["concat", "poi-", ["get", "category"]],
          "icon-size": ["interpolate", ["linear"], ["zoom"], 9.5, 0.34, 12, 0.5, 15, 0.7, 18, 0.9],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "icon-pitch-alignment": "viewport",
          "icon-rotation-alignment": "viewport",
          "icon-padding": 1
        },
        paint: { "icon-opacity": 0.98 }
      });
      if (!state.poiEventsBound) {
        state.map.on("click", POI_LAYER_ID, (event) => {
          const feature = event.features && event.features[0];
          if (!feature) return;
          const place = state.places.find((item) => item.id === feature.properties.id);
          if (!place) return;
          new maplibregl.Popup({ offset: 14, closeButton: false })
            .setLngLat(place.coordinates)
            .setDOMContent(makePopup(place))
            .addTo(state.map);
        });
        state.map.on("mouseenter", POI_LAYER_ID, () => { state.map.getCanvas().style.cursor = "pointer"; });
        state.map.on("mouseleave", POI_LAYER_ID, () => { state.map.getCanvas().style.cursor = ""; });
        state.poiEventsBound = true;
      }
    }
    updatePoiLayerData();
  }

  function updatePoiLayerData() {
    const source = state.map && state.map.getSource(POI_SOURCE_ID);
    if (!source) return;
    source.setData(makePoiFeatureCollection(state.places.filter(matchesFilters)));
  }

  function renderMarkers() {
    updatePoiLayerData();
    renderList(state.places.filter(matchesFilters));
  }

  function scheduleFilterRender() {
    if (state.filterFrame) window.cancelAnimationFrame(state.filterFrame);
    state.filterFrame = window.requestAnimationFrame(() => {
      state.filterFrame = 0;
      renderMarkers();
    });
  }

  function matchesFilters(place) {
    const categoryMatch = state.activeCategory === "all" || place.category === state.activeCategory;
    const searchMatch = !state.search || `${place.name} ${CATEGORY_META[place.category].label}`.toLowerCase().includes(state.search);
    return categoryMatch && searchMatch;
  }

  function renderList(visible) {
    elements.list.replaceChildren();
    elements.count.textContent = `${visible.length} FOUND`;
    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-map-location-dot";
      const title = document.createElement("strong");
      title.textContent = state.places.length ? "No matching places" : "No places loaded yet";
      const detail = document.createElement("span");
      detail.textContent = state.places.length ? "Try another filter or search." : "Zoom in and refresh places in view.";
      empty.append(icon, title, detail);
      elements.list.append(empty);
      return;
    }
    visible.slice(0, 100).forEach((place) => {
      const button = document.createElement("button");
      button.className = "place-item";
      button.type = "button";
      const icon = document.createElement("span");
      icon.className = "place-icon";
      const iconGlyph = document.createElement("i");
      iconGlyph.className = `fa-solid ${CATEGORY_META[place.category].icon}`;
      iconGlyph.setAttribute("aria-hidden", "true");
      icon.append(iconGlyph);
      const copy = document.createElement("span");
      copy.className = "place-copy";
      const name = document.createElement("strong");
      const category = document.createElement("small");
      name.textContent = place.name;
      category.textContent = CATEGORY_META[place.category].label;
      copy.append(name, category);
      const arrow = document.createElement("i");
      arrow.className = "fa-solid fa-arrow-up-right-from-square place-arrow";
      button.append(icon, copy, arrow);
      button.addEventListener("click", () => {
        state.map.flyTo({ center: place.coordinates, zoom: Math.max(state.map.getZoom(), 15), speed: 1.2 });
        new maplibregl.Popup({ offset: 14, closeButton: false })
          .setLngLat(place.coordinates)
          .setDOMContent(makePopup(place))
          .addTo(state.map);
      });
      elements.list.append(button);
    });
  }


  function setLocationLabel(label, subtitle = "OPENSTREETMAP SEARCH") {
    state.locationLabel = label;
    elements.area.textContent = label;
    const subtitleElement = $("map-subtitle");
    if (subtitleElement) subtitleElement.textContent = subtitle;
  }

  async function searchLocation(rawQuery) {
    const query = rawQuery.trim();
    if (query.length < 2 || state.geocodeBusy) return;
    const cacheKey = query.toLocaleLowerCase();
    let result = state.geocodeCache.get(cacheKey);
    if (!result) {
      const wait = Math.max(0, 1100 - (Date.now() - state.lastGeocodeAt));
      if (wait) await new Promise((resolve) => window.setTimeout(resolve, wait));
      state.geocodeBusy = true;
      setStatus("Searching world locations");
      try {
        const url = new URL(GEOCODER_URL);
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "1");
        url.searchParams.set("q", query);
        state.lastGeocodeAt = Date.now();
        const response = await fetch(url, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error(`Geocoder returned ${response.status}`);
        const results = await response.json();
        result = results[0];
        if (!result) {
          showToast("No matching location found. Try a more specific name.");
          setStatus("Location not found");
          return;
        }
        state.geocodeCache.set(cacheKey, result);
      } catch (error) {
        console.warn("Location search failed:", error);
        showToast("Location search is temporarily unavailable. Try again shortly.");
        setStatus("Location search unavailable");
        return;
      } finally {
        state.geocodeBusy = false;
      }
    }
    const lat = Number(result.lat);
    const lon = Number(result.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      showToast("The location result did not contain valid coordinates.");
      return;
    }
    const label = result.name || result.display_name?.split(",")[0] || "SEARCH RESULT";
    setLocationLabel(label.toUpperCase(), "OPENSTREETMAP · WORLD SEARCH");
    state.search = "";
    elements.search.value = "";
    state.currentBoundsKey = null;
    state.lastFetch = 0;
    state.activeCategory = "all";
    $("category-filters").querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.category === "all"));
    const placeType = result.addresstype || result.type || "";
    const destinationZoom = placeType === "country" ? 5.8
      : placeType === "state" ? 7.8
      : placeType === "city" || placeType === "municipality" ? 13.2
      : placeType === "town" || placeType === "village" ? 14
      : 14.4;
    state.map.flyTo({
      center: [lon, lat],
      zoom: destinationZoom,
      pitch: DEFAULT_PITCH,
      bearing: DEFAULT_BEARING,
      speed: 1.15
    });
    renderMarkers();
    setStatus("Loading places at destination");
    showToast(`Showing ${label}`);
  }

  function locateUser() {
    if (!navigator.geolocation) {
      showToast("Location is unavailable. Staying in Vice City.");
      state.map.flyTo({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM, pitch: DEFAULT_PITCH, bearing: DEFAULT_BEARING });
      return;
    }
    setStatus("Requesting location permission");
    navigator.geolocation.getCurrentPosition((position) => {
      const center = [position.coords.longitude, position.coords.latitude];
      setLocationLabel("YOUR LOCATION", "DEVICE LOCATION · NOT STORED");
      state.currentBoundsKey = null;
      state.lastFetch = 0;
      state.map.flyTo({ center, zoom: 14.5, pitch: DEFAULT_PITCH, bearing: DEFAULT_BEARING, speed: 1.15 });
      showToast("Centered on your current location.");
    }, () => {
      setLocationLabel("VICE CITY AREA", "LOCATION UNAVAILABLE · FALLBACK");
      state.map.flyTo({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM, pitch: DEFAULT_PITCH, bearing: DEFAULT_BEARING });
      showToast("Location permission unavailable. Showing Vice City.");
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  function boundsKey() {
    const bounds = state.map.getBounds();
    return [bounds.getSouth(), bounds.getWest(), bounds.getNorth(), bounds.getEast()]
      .map((value) => value.toFixed(2)).join(",");
  }

  async function loadPlaces(force = false) {
    if (!state.map) return;
    if (state.map.getZoom() < 9.5) {
      setStatus("Zoom in to load nearby places");
      return;
    }
    const key = boundsKey();
    if (!force && state.currentBoundsKey === key) return;
    const now = Date.now();
    if (now - state.lastFetch < 3500 && !force) return;
    state.lastFetch = now;
    setStatus("Searching OpenStreetMap");
    $("refresh-places").disabled = true;
    const bounds = state.map.getBounds();
    const bbox = [bounds.getSouth(), bounds.getWest(), bounds.getNorth(), bounds.getEast()].join(",");
    const query = `[out:json][timeout:25];(nwr["amenity"~"^(restaurant|cafe|fast_food|food_court|ice_cream|biergarten|bakery)$"](${bbox}););out center tags 350;(nwr["amenity"~"^(fuel|car_repair|car_wash|car_rental|bar|nightclub|pub)$"](${bbox});nwr["shop"~"^(clothes|fashion|shoes|boutique|department_store|car_repair|car)$"](${bbox});nwr["tourism"~"^(attraction|museum|viewpoint)$"](${bbox}););out center tags 350;`;
    if (state.activeController) state.activeController.abort();
    const controller = new AbortController();
    state.activeController = controller;
    const requestId = ++state.requestSequence;
    const timeout = window.setTimeout(() => controller.abort(), 24000);
    try {
      let response = null;
      let lastError = null;
      for (const endpoint of OVERPASS_ENDPOINTS) {
        try {
          const candidate = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
            body: `data=${encodeURIComponent(query)}`,
            signal: controller.signal
          });
          if (!candidate.ok) throw new Error(`Overpass returned ${candidate.status}`);
          response = candidate;
          break;
        } catch (error) {
          lastError = error;
          if (controller.signal.aborted) throw error;
        }
      }
      if (!response) throw lastError || new Error("No Overpass endpoint responded");
      const data = await response.json();
      if (requestId !== state.requestSequence) return;
      const incoming = (data.elements || []).map((item) => {
        const tags = item.tags || {};
        const category = classify(tags);
        const lat = item.lat ?? item.center?.lat;
        const lon = item.lon ?? item.center?.lon;
        if (!category || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
        return { id: `${item.type}-${item.id}`, name: placeName(tags, CATEGORY_META[category].label), category, coordinates: [lon, lat] };
      }).filter(Boolean);
      state.places = incoming;
      updatePoiLayerData();
      state.currentBoundsKey = key;
      renderMarkers();
      setStatus(`${state.places.length} places indexed`);
      if (!incoming.length) showToast("No tagged places in this view. Try zooming out slightly.");
    } catch (error) {
      if (requestId !== state.requestSequence) return;
      setStatus("Place search unavailable");
      showToast(error.name === "AbortError" ? "Place search timed out. Try again shortly." : "Could not reach OpenStreetMap places right now.");
    } finally {
      window.clearTimeout(timeout);
      if (requestId === state.requestSequence) {
        state.activeController = null;
        $("refresh-places").disabled = false;
      }
    }
  }

  function addRegionLabels() {
    REGION_LABELS.forEach((region) => {
      const label = document.createElement("div");
      label.className = "region-label";
      label.setAttribute("aria-hidden", "true");
      label.textContent = region.name;
      const marker = new maplibregl.Marker({ element: label, anchor: "center" })
        .setLngLat(region.coordinates).addTo(state.map);
      state.regionMarkers.push(marker);
    });
  }

  function updateReadouts() {
    const center = state.map.getCenter();
    elements.coordinates.textContent = `${Math.abs(center.lat).toFixed(4)}° ${center.lat >= 0 ? "N" : "S"} / ${Math.abs(center.lng).toFixed(4)}° ${center.lng >= 0 ? "E" : "W"}`;
    elements.zoom.textContent = `ZOOM ${state.map.getZoom().toFixed(1)}`;
    elements.area.textContent = state.locationLabel;
  }

  function bindControls() {
    $("zoom-in").addEventListener("click", () => state.map.zoomIn());
    $("zoom-out").addEventListener("click", () => state.map.zoomOut());
    $("reset-bearing").addEventListener("click", () => state.map.easeTo({ bearing: DEFAULT_BEARING, pitch: DEFAULT_PITCH }));
    $("locate-button").addEventListener("click", locateUser);
    $("refresh-places").addEventListener("click", () => loadPlaces(true));
    const sidebar = $("sidebar");
    const workspace = document.querySelector(".workspace");
    const toggleSidebar = (open) => {
      sidebar.classList.toggle("open", open);
      workspace.classList.toggle("sidebar-open", open);
      $("sidebar-toggle").setAttribute("aria-expanded", String(open));
    };
    $("sidebar-toggle").addEventListener("click", () => toggleSidebar(!sidebar.classList.contains("open")));
    $("sidebar-close").addEventListener("click", () => toggleSidebar(false));
    workspace.addEventListener("click", (event) => {
      if (event.target === workspace && sidebar.classList.contains("open")) toggleSidebar(false);
    });
    $("map").addEventListener("click", () => {
      if (window.matchMedia("(max-width: 620px)").matches && sidebar.classList.contains("open")) toggleSidebar(false);
    });
    $("map-style").addEventListener("change", (event) => {
      const style = MAP_STYLES[event.target.value];
      state.map.setStyle(style);
      showToast(`${event.target.options[event.target.selectedIndex].text} selected`);
    });
    elements.search.addEventListener("input", (event) => {
      state.search = event.target.value.trim().toLowerCase();
      scheduleFilterRender();
    });
    elements.search.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        searchLocation(elements.search.value);
      }
    });
    $("category-filters").addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      state.activeCategory = button.dataset.category;
      $("category-filters").querySelectorAll(".category-chip").forEach((chip) => chip.classList.toggle("active", chip === button));
      renderMarkers();
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        elements.search.focus();
      }
      if (event.key === "Escape") {
        elements.search.blur();
        if ($("sidebar").classList.contains("open")) {
          $("sidebar").classList.remove("open");
          document.querySelector(".workspace").classList.remove("sidebar-open");
          $("sidebar-toggle").setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  async function init() {
    elements.loading.innerHTML = '<span class="loader"></span><strong>CONNECTING TO LEONIDA</strong><small>Loading map engine and world tiles…</small>';
    try {
      maplibregl = await loadMapLibrary();
    } catch (error) {
      console.error("MapLibre loading failed:", error);
      elements.loading.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i><strong>MAP ENGINE COULD NOT LOAD</strong><small>Both map library CDNs were unreachable. Check your connection and reload.</small>';
      setStatus("Map engine connection failed");
      return;
    }
    state.map = new maplibregl.Map({
      container: "map",
      style: MAP_STYLES.street,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 4,
      maxZoom: 19,
      pitch: DEFAULT_PITCH,
      bearing: DEFAULT_BEARING,
      maxPitch: 75,
      canvasContextAttributes: { antialias: true },
      attributionControl: false,
      renderWorldCopies: false
    });
    state.map.on("load", () => {
      elements.loading.classList.add("hidden");
      addPoiLayers();
      addRegionLabels();
      updateReadouts();
      loadPlaces(true);
      locateUser();
    });
    state.map.on("moveend", () => {
      updateReadouts();
      window.clearTimeout(state.requestTimer);
      state.requestTimer = window.setTimeout(() => loadPlaces(false), 900);
    });
    state.map.on("style.load", () => {
      if (state.map.getPitch() < DEFAULT_PITCH) state.map.setPitch(DEFAULT_PITCH);
      addPoiLayers();
    });
    state.map.on("error", (event) => {
      if (!state.styleFallbackTried && event.error && !state.map.isStyleLoaded()) {
        state.styleFallbackTried = true;
        state.map.setStyle(MAP_STYLES.summer);
        showToast("Switching to the alternate map style…");
        return;
      }
      if (event.error) console.warn("Map resource error:", event.error.message);
    });
    bindControls();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
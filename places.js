(() => {
  "use strict";

  // Change these together if you switch to another map tile provider.
  const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const tileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const mapElement = document.querySelector("#places-map");
  const mapMessage = document.querySelector("#map-message");
  const categories = {
    restaurant: {
      label: "Restaurants",
      drawing: '<path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18M19 21V3c-3 2-4 5-4 9h4"/>',
    },
    cafe: {
      label: "Coffee & brunch",
      drawing: '<path d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8ZM16 9h2a3 3 0 1 1 0 6h-2M7 3v2M12 3v2M3 21h15"/>',
    },
    shop: {
      label: "Fashion & lifestyle",
      drawing: '<path d="m8 3-5 3-2 5 4 2 1-3v11h12V10l1 3 4-2-2-5-5-3a4 4 0 0 1-8 0Z"/>',
    },
    jewellery: {
      label: "Jewellery",
      drawing: '<circle cx="12" cy="15" r="6"/><path d="m8 5 2-3h4l2 3-4 5-4-5ZM8 5h8M10 2l2 8 2-8"/>',
    },
    sport: {
      label: "Sport",
      drawing: '<rect x="4" y="5" width="4" height="14" rx="1"/><rect x="16" y="5" width="4" height="14" rx="1"/><path d="M8 12h8M2 9v6M22 9v6M2 12h2M20 12h2"/>',
    },
    market: {
      label: "Food markets",
      drawing: '<path d="m3 10 2 11h14l2-11H3ZM7 10l4-7M17 10l-4-7M9 14v3M15 14v3M2 10h20"/>',
    },
    gallery: {
      label: "Art & galleries",
      drawing: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="17" cy="11" r="1" fill="currentColor" stroke="none"/>',
    },
  };

  function showMessage(message) {
    mapMessage.textContent = message;
    mapMessage.hidden = false;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function iconMarkup(drawing) {
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
  }

  function addCategoryFilters(map, markers) {
    if (!markers.length) return;
    const available = Object.keys(categories).filter((key) =>
      markers.some(({ place }) => place.category === key));
    const labels = {
      restaurant: "Restaurants", cafe: "Cafés", shop: "Shops", jewellery: "Jewellery",
      sport: "Sport", market: "Markets", gallery: "Art",
    };
    // No categories selected means the full collection is visible.
    const selected = new Set();
    const buttons = new Map();
    const control = L.control({ position: "topright" });
    control.onAdd = () => {
      const container = element("div", "gem-filters", "");
      const toggle = element("button", "gem-filter-toggle", "");
      toggle.type = "button";
      toggle.innerHTML = iconMarkup('<path d="M4 6h16M7 12h10M10 18h4"/>');
      const toggleLabel = element("span", "", "Filters");
      toggle.append(toggleLabel);
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-controls", "gem-filter-options");

      const panel = element("div", "gem-filter-options", "");
      panel.id = "gem-filter-options";
      panel.hidden = true;
      panel.setAttribute("role", "group");
      panel.setAttribute("aria-label", "Gem categories");
      const allButton = element("button", "gem-filter-button", "All Gems");
      allButton.type = "button";
      allButton.dataset.category = "all";
      panel.append(allButton);
      const status = element("span", "gem-filter-status", "");
      status.setAttribute("role", "status");

      function updateFilters() {
        let shown = 0;
        for (const { place, marker } of markers) {
          const visible = selected.size === 0 || selected.has(place.category);
          if (visible) {
            if (!map.hasLayer(marker)) map.addLayer(marker);
            shown++;
          } else if (map.hasLayer(marker)) {
            map.removeLayer(marker);
          }
        }
        allButton.setAttribute("aria-pressed", String(selected.size === 0));
        for (const [key, button] of buttons) {
          button.setAttribute("aria-pressed", String(selected.has(key)));
        }
        toggleLabel.textContent = selected.size ? `Filters · ${selected.size}` : "Filters";
        status.textContent = `${shown} ${shown === 1 ? "Gem" : "Gems"} shown.`;
      }

      allButton.addEventListener("click", () => {
        selected.clear();
        updateFilters();
      });
      for (const key of available) {
        const button = element("button", `gem-filter-button place-pin--${key}`, "");
        button.type = "button";
        button.dataset.category = key;
        button.title = categories[key].label;
        button.innerHTML = iconMarkup(categories[key].drawing);
        button.append(element("span", "", labels[key]));
        button.addEventListener("click", () => {
          if (selected.has(key)) selected.delete(key);
          else selected.add(key);
          if (selected.size === available.length) selected.clear();
          updateFilters();
        });
        buttons.set(key, button);
        panel.append(button);
      }

      function setOpen(open) {
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
      }
      toggle.addEventListener("click", () => setOpen(panel.hidden));
      container.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          setOpen(false);
          toggle.focus();
        }
      });
      map.on("click popupopen", () => setOpen(false));
      L.DomEvent.disableClickPropagation(container);
      L.DomEvent.disableScrollPropagation(container);
      for (const type of ["gesturestart", "gesturechange", "gestureend"]) {
        container.addEventListener(type, (event) => event.stopPropagation());
      }
      container.append(toggle, panel, status);
      updateFilters();
      return container;
    };
    control.addTo(map);
  }

  function popupContent(place) {
    const content = element("div", "place-popup", "");
    content.append(element("span", "popup-category", categories[place.category].label));
    if (place.sample) content.append(element("span", "sample-label", "Sample gem"));
    content.append(
      element("h2", "popup-title", place.name),
      element("p", "popup-location", place.location),
    );
    if (place.note) content.append(element("p", "popup-note", place.note));
    const links = element("div", "popup-links", "");
    const directions = element("a", "", "Directions");
    directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.name}, ${place.location}`)}`;
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    links.append(directions);
    if (place.website) {
      const website = element("a", "", "Details");
      website.href = place.website;
      website.target = "_blank";
      website.rel = "noopener noreferrer";
      links.append(website);
    }
    content.append(links);
    return content;
  }

  function validatePlaces(places) {
    if (!Array.isArray(places)) throw new Error("Expected a list of gems.");
    const ids = new Set();
    for (const place of places) {
      if (!place || !["id", "name", "location"].every(
        (key) => typeof place[key] === "string" && place[key].trim(),
      ) || !Object.hasOwn(categories, place.category)
        || ids.has(place.id) || !Array.isArray(place.coordinates)
        || place.coordinates.length !== 2
        || !place.coordinates.every(Number.isFinite)
        || Math.abs(place.coordinates[0]) > 90 || Math.abs(place.coordinates[1]) > 180
        || (place.sample !== undefined && typeof place.sample !== "boolean")
        || (place.note !== undefined && typeof place.note !== "string")
        || (place.website !== undefined && (typeof place.website !== "string"
          || !/^https:\/\//.test(place.website)))) {
        throw new Error("Invalid gem entry.");
      }
      ids.add(place.id);
    }
    return places;
  }

  function enableTrackpadPinch(map) {
    // Safari on Mac sends gesture events; Chrome sends wheel events, handled by Leaflet.
    // Keep Leaflet's own touch pinch handling on phones and tablets.
    if (L.Browser.mobile) return;
    let startZoom = null;
    let anchor;

    mapElement.addEventListener("gesturestart", (event) => {
      event.preventDefault();
      startZoom = map.getZoom();
      anchor = Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
        ? map.mouseEventToContainerPoint(event)
        : map.getSize().divideBy(2);
    }, { passive: false });

    mapElement.addEventListener("gesturechange", (event) => {
      if (startZoom === null || !Number.isFinite(event.scale) || event.scale <= 0) return;
      event.preventDefault();
      const zoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(),
        startZoom + Math.log2(event.scale)));
      map.setZoomAround(anchor, zoom, { animate: false });
    }, { passive: false });

    mapElement.addEventListener("gestureend", (event) => {
      if (startZoom !== null) event.preventDefault();
      startZoom = null;
    }, { passive: false });
  }

  async function initializeMap() {
    if (!window.L) {
      showMessage("The map could not load. Please try again later.");
      return;
    }

    const map = L.map(mapElement, {
      scrollWheelZoom: true,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 100,
      minZoom: 2,
      maxZoom: 19,
    })
      .setView([51.53, -0.08], 12);
    enableTrackpadPinch(map);
    L.tileLayer(tileUrl, { attribution: tileAttribution, maxZoom: 19 }).addTo(map);

    let places;
    try {
      const response = await fetch("places.json");
      if (!response.ok) throw new Error("Could not load gems.");
      places = validatePlaces(await response.json());
    } catch {
      showMessage("The gems could not load. Please try again later.");
      return;
    }

    const markers = [];
    for (const place of places) {
      const category = categories[place.category];
      const marker = L.marker(place.coordinates, {
        icon: L.divIcon({
          className: `place-pin place-pin--${place.category}`,
          html: iconMarkup(category.drawing),
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -16],
        }),
        title: `${place.name} · ${category.label}${place.sample ? " (sample)" : ""}`,
        alt: `${place.name} · ${category.label}${place.sample ? " (sample)" : ""}`,
        riseOnHover: true,
      }).addTo(map)
        .bindTooltip(element("span", "", `${place.name} · ${category.label}`))
        .bindPopup(popupContent(place), { maxWidth: 290, minWidth: 200 })
        .on("popupopen", (event) => {
          event.target.closeTooltip();
          // Reveal nearby gems in dense areas such as Soho without moving their pins.
          if (map.getZoom() < 16) map.setView(place.coordinates, 16, { animate: false });
        });
      markers.push({ place, marker });
    }

    if (places.length) {
      map.fitBounds(L.latLngBounds(places.map((place) => place.coordinates)), {
        padding: [35, 35], maxZoom: 14, animate: false,
      });
    }
    addCategoryFilters(map, markers);
  }

  initializeMap().catch(() => showMessage("The map could not load. Please try again later."));
})();

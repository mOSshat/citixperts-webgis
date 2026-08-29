# User Manual — CitiXperts Web GIS

## What is this?

CitiXperts Web GIS is an interactive map application for exploring points of interest across Morocco — landmarks, nature spots, religious sites, museums, and markets.

**Open the live app here:** https://mosshat.github.io/citixperts-webgis/

No installation or account is required — it runs directly in your web browser, on desktop or mobile.

## Getting Started

When you open the app, you'll see:
- A **map** centered on Morocco, with colored dots marking points of interest
- A **top bar** with the app title and a search box
- A **sidebar** listing places, with filter options — docked on the left on desktop, or a bottom sheet you can swipe on mobile
- **Controls** in the bottom-right: satellite/street toggle, locate button, and zoom buttons

## Features

### 1. Exploring the Map
- **Zoom in/out**: use the `+` / `−` buttons in the bottom-right, or scroll with your mouse wheel
- **Pan**: click and drag anywhere on the map
- **Coordinates**: your current mouse position (latitude/longitude) is shown in the bottom-left corner

### 2. Viewing a Place
Click any colored dot on the map to open a popup showing:
- The place's name
- Its category (Landmark, Nature, Religious, Museum, or Market)
- A short description

### 3. Searching
Type into the search box at the top of the page. As you type, a dropdown appears with matching results:
- Results labeled **POI** are places already in the app's dataset — matched instantly, and typo-tolerant, so you don't need to spell a name exactly right
- Results labeled **Place** can be *any* location worldwide, found via OpenStreetMap's search service — these appear shortly after you stop typing

Click any result to fly the map there. The zoom level adjusts automatically — a city search frames the whole city, while a specific landmark zooms in close.

### 4. Filtering by Category
Open the sidebar (tap the **"Places"** button if it's collapsed) and find the **Filters** section — tap its header to expand or collapse the category chips. Each category has a colored chip:
- Tap a chip to hide that category's markers from the map
- Tap it again to show them
- Tap **"Clear all"** to reset every filter back on

### 5. Browsing the Places List
The sidebar lists every place currently visible based on your active filters, with a live count at the top. Tap any item to fly directly to it on the map and view its details.

**On desktop**, use the arrow toggle to collapse or expand the sidebar — your preference is remembered the next time you visit.
**On mobile**, the sidebar opens as a sheet over the lower part of the map; swipe it away or use its close control, and tap the **"Places"** pill to bring it back.

### 6. Finding Your Location
Tap the locate button (bottom-right, above the zoom controls — the icon shows an arrow/compass). Your browser will ask for permission to share your location — once granted, the map centers on your position and marks it with a pulsing blue dot.

*Note: this requires location services to be enabled on your device and permission granted in your browser.*

### 7. Switching to Satellite View
Tap the **"Satellite"** button (bottom-right) to switch from the standard street map to real satellite imagery. Tap it again (now labeled "Map") to switch back. The first tap may take a brief moment to load the preview image — after that it's instant.

## Troubleshooting

| Issue | Likely cause / fix |
|---|---|
| Map tiles don't load | Check your internet connection; tiles load live from OpenStreetMap/Esri |
| Locate button doesn't work | Make sure location permissions are allowed for the site in your browser settings |
| Search shows no "Place" results | Global search depends on an external API and may be briefly rate-limited; local "POI" results will still work |
| Sidebar reopened in a state I didn't expect | On desktop, its open/closed state is remembered per-browser via local storage — clearing your browser's site data will reset it |

## Feedback

This application was built as part of a software development internship with CitiXperts SARL. For questions or feedback, contact the project supervisor, Dr. Badr Ben Hichou, or the developer, Mossaab Toualia.

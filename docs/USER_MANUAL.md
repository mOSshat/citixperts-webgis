# User Manual — CitiXperts Web GIS

## What is this?

CitiXperts Web GIS is an interactive map application for exploring points of interest across Morocco — landmarks, nature spots, religious sites, museums, and markets.

**Open the live app here:** https://mosshat.github.io/citixperts-webgis/

No installation or account is required — it runs directly in your web browser.

## Getting Started

When you open the app, you'll see:
- A **map** centered on Morocco, with colored dots marking points of interest
- A **top bar** with the app title and a search box
- A **sidebar** on the left listing all places, with filter options
- **Controls** in the bottom-right: satellite toggle, locate button, and zoom buttons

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
- Results labeled **POI** are places already in the app's dataset
- Results labeled **Place** can be *any* location worldwide, found via OpenStreetMap

Click any result to jump the map to that location. Typos are tolerated — you don't need to spell the name exactly right for local POIs.

### 4. Filtering by Category
Open the sidebar (click the **"Places"** button if it's collapsed) to see the **Filters** section. Each category has a colored chip:
- Click a chip to hide that category's markers from the map
- Click it again to show them
- Click **"Clear all"** to reset every filter back on

### 5. Browsing the Places List
The sidebar lists every place currently visible (based on your active filters). Click any item in the list to fly directly to it on the map and view its details.

To collapse the sidebar, click the **✕** button in its top-right corner. Click the **"Places"** pill button that appears to bring it back.

### 6. Finding Your Location
Click the circular **locate button** (bottom-right, above the zoom controls). Your browser will ask for permission to share your location — once granted, the map centers on your position and marks it with a pulsing blue dot.

*Note: this requires location services to be enabled on your device and permission granted in your browser.*

### 7. Switching to Satellite View
Click the **"Satellite"** button (bottom-right) to switch from the standard street map to satellite imagery. Click it again (now labeled "Map") to switch back.

## Troubleshooting

| Issue | Likely cause / fix |
|---|---|
| Map tiles don't load | Check your internet connection; map tiles are loaded live from OpenStreetMap/Esri |
| Locate button doesn't work | Make sure location permissions are allowed for the site in your browser settings |
| Search shows no "Place" results | Global search depends on an external API and may be briefly rate-limited; local "POI" results will still work |

## Feedback

This application was built as part of a software development internship with CitiXperts SARL. For questions or feedback, contact the project supervisor, Dr. Badr Ben Hichou, or the developer, Mossaab Toualia.

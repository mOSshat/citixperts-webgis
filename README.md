# CitiXperts Web GIS

An interactive Web GIS application for exploring points of interest across Morocco — built as part of a software development internship with **CitiXperts SARL**.

**Live app:** https://mosshat.github.io/citixperts-webgis/

![License](https://img.shields.io/badge/status-internship--project-blue)

## About

This project was developed during a 1-month remote internship, following a **Vibe Coding** methodology where AI tools were used to accelerate development while the intern reviewed, tested, and understood every change. See the [Special Terms of Reference](docs/) for full internship context.

## Features

- 🗺️ Interactive map (Leaflet.js + OpenStreetMap)
- 📍 26 points of interest across Morocco, spanning 5 categories
- 🔍 Fuzzy local search + global location search (OpenStreetMap Nominatim)
- 🏷️ Category filtering via the sidebar
- 📡 Geolocation ("find my location")
- 🛰️ Satellite / street view toggle
- 📱 Responsive design

## Tech Stack

HTML5 · CSS3 · JavaScript (ES6) · Leaflet.js · OpenStreetMap · GeoJSON

No build tools or frameworks — this is a static site, deployable anywhere.

## Running Locally

```bash
git clone git@github.com:mOSshat/citixperts-webgis.git
cd citixperts-webgis
```

Open `index.html` with a local server (e.g. VS Code's **Live Server** extension) — the map's tile requests require a proper `http://` origin, not `file://`.

## Project Structure

```
citixperts-webgis/
├── index.html
├── css/style.css
├── js/app.js
├── data/pois.geojson
└── docs/
    ├── TECHNICAL_DOCUMENTATION.md
    └── USER_MANUAL.md
```

## Documentation

- 📘 [Technical Documentation](docs/TECHNICAL_DOCUMENTATION.md) — architecture, modules, data schema
- 📗 [User Manual](docs/USER_MANUAL.md) — how to use every feature

## Credits

- **Intern:** Mossaab Toualia — Bachelor of Computer Science and Technology, South China University of Technology
- **Supervisor:** Dr. Badr Ben Hichou — CEO, CitiXperts SARL
- **Map data:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- **Satellite imagery:** © Esri, Maxar, Earthstar Geographics
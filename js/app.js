// Initialize the map, centered on Morocco
// Coordinates roughly center the country (near Beni Mellal / central Morocco)
const map = L.map('map').setView([31.7917, -7.0926], 6);

// Add OpenStreetMap tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19,
}).addTo(map);

// Show live coordinates as the mouse moves over the map
const coordsDisplay = document.getElementById('coords');

map.on('mousemove', (e) => {
  const lat = e.latlng.lat.toFixed(5);
  const lng = e.latlng.lng.toFixed(5);
  coordsDisplay.textContent = `Lat: ${lat}, Lng: ${lng}`;
});
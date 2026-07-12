(() => {
  if (!window.L) return;
  const map = L.map('liveMap', { zoomControl: false, attributionControl: true }).setView([23.8103, 90.4125], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const currentIcon = L.divIcon({ className: '', html: '<div class="current-location-marker"></div>', iconSize: [19, 19], iconAnchor: [9, 9] });
  const destinationIcon = L.divIcon({ className: '', html: '<div class="destination-marker"></div>', iconSize: [22, 22], iconAnchor: [11, 21] });
  let currentMarker;
  let destinationMarker;

  function message(text) {
    const box = document.querySelector('#mapMessage');
    box.textContent = text; box.classList.add('show');
    setTimeout(() => box.classList.remove('show'), 2400);
  }
  function showLocation(position) {
    const point = [position.coords.latitude, position.coords.longitude];
    if (currentMarker) currentMarker.setLatLng(point); else currentMarker = L.marker(point, { icon: currentIcon }).addTo(map).bindPopup('Your current location');
    map.flyTo(point, 15, { duration: 1.1 });
    message('Current location found');
  }
  function locate() {
    if (!navigator.geolocation) return message('Location is not available in this browser');
    navigator.geolocation.getCurrentPosition(showLocation, () => message('Allow location access to find you'), { enableHighAccuracy: true, timeout: 10000 });
  }
  async function searchDestination() {
    const value = document.querySelector('#destination').value.trim();
    if (!value) return;
    try {
      message('Finding destination…');
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(value + ', Dhaka, Bangladesh')}`);
      const result = await response.json();
      if (!result.length) return message('Destination not found on the map');
      const point = [Number(result[0].lat), Number(result[0].lon)];
      if (destinationMarker) destinationMarker.setLatLng(point); else destinationMarker = L.marker(point, { icon: destinationIcon }).addTo(map);
      destinationMarker.bindPopup(result[0].display_name).openPopup();
      map.flyTo(point, 15, { duration: 1.1 });
      message('Destination pinned');
    } catch { message('Could not load this destination'); }
  }
  document.querySelector('#locate').addEventListener('click', locate);
  document.querySelector('#zoomIn').addEventListener('click', () => map.zoomIn());
  document.querySelector('#zoomOut').addEventListener('click', () => map.zoomOut());
  document.querySelector('#destination').addEventListener('change', searchDestination);
  document.querySelector('#destination').addEventListener('keydown', (event) => { if (event.key === 'Enter') searchDestination(); });
  document.querySelectorAll('[data-destination]').forEach((place) => place.addEventListener('click', () => setTimeout(searchDestination, 0)));
  setTimeout(() => map.invalidateSize(), 100);
})();

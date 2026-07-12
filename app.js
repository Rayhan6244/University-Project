const $ = (s) => document.querySelector(s);
const destination = $('#destination');
const sheet = $('#rideSheet');
const toast = $('#toast');
let selected = { name: 'MoveX', price: 235 };

document.querySelectorAll('.nav-item').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
  document.querySelectorAll('.view').forEach((view) => view.classList.remove('active-view'));
  button.classList.add('active');
  $('#' + button.dataset.view).classList.add('active-view');
}));

function openRides(value) {
  const place = value || destination.value.trim();
  if (!place) { destination.focus(); destination.classList.add('shake'); setTimeout(() => destination.classList.remove('shake'), 400); return; }
  $('#sheetDestination').textContent = place;
  $('#sheetPickup').textContent = $('#pickup').value;
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
}
destination.addEventListener('keydown', (event) => { if (event.key === 'Enter') openRides(); });
document.querySelectorAll('.field-action').forEach((button) => button.addEventListener('click', openRides));
document.querySelectorAll('[data-destination]').forEach((place) => place.addEventListener('click', () => { destination.value = place.dataset.destination; openRides(place.dataset.destination); }));
$('#closeSheet').addEventListener('click', () => sheet.classList.remove('open'));
$('.sheet-backdrop').addEventListener('click', () => sheet.classList.remove('open'));
$('#addStop').addEventListener('click', () => showToast('You can add a stop after selecting a ride.'));
document.querySelectorAll('.ride-option').forEach((option) => option.addEventListener('click', () => {
  document.querySelectorAll('.ride-option').forEach((item) => item.classList.remove('selected'));
  option.classList.add('selected'); selected = { name: option.querySelector('b').textContent, price: option.dataset.price };
  $('#confirmRide').textContent = `Request ${selected.name} · ৳ ${selected.price}`;
}));
$('#confirmRide').addEventListener('click', () => { sheet.classList.remove('open'); showToast(`${selected.name} requested — finding your driver…`); });
function showToast(message) { toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3200); }
$('#locate').addEventListener('click', () => { $('#mapMessage').classList.add('show'); setTimeout(() => $('#mapMessage').classList.remove('show'), 1800); });
let zoom = 1; $('#zoomIn').addEventListener('click', () => { zoom = Math.min(1.35, zoom + .08); $('.map-grid').style.transform = `scale(${zoom})`; }); $('#zoomOut').addEventListener('click', () => { zoom = Math.max(.8, zoom - .08); $('.map-grid').style.transform = `scale(${zoom})`; });

let moveSocket;
window.connectMoveSocket = function connectMoveSocket() {
  const token = localStorage.getItem('move_token');
  if (!token || !window.io || (moveSocket && moveSocket.connected)) return;
  moveSocket = io({ auth: { token } });
  window.moveSocket = moveSocket;
  moveSocket.on('session:ready', (data) => console.info(data.message));
  moveSocket.on('ride:status', (data) => {
    const card = document.querySelector('#tripStatusCard');
    const title = document.querySelector('#tripStatusTitle');
    const copy = document.querySelector('#tripStatusText');
    const progress = document.querySelector('#tripProgress');
    const driver = document.querySelector('#driverPreview');
    card.classList.add('open');
    title.textContent = data.status === 'driver_assigned' ? 'Your driver is on the way' : 'Finding your driver';
    copy.textContent = data.message;
    progress.style.width = data.status === 'driver_assigned' ? '100%' : '38%';
    if (data.driver) {
      document.querySelector('#driverName').textContent = data.driver.name;
      document.querySelector('#driverPreview small').textContent = `★ ${data.driver.rating} · ${data.driver.vehicle} · ${data.driver.plate}`;
      driver.classList.remove('hidden');
    }
    const toast = document.querySelector('#toast');
    toast.textContent = data.message; toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3200);
  });
  moveSocket.on('connect_error', (error) => console.warn('Socket connection:', error.message));
  moveSocket.on('ride:error', (data) => alert(data.message));
};
document.querySelector('#confirmRide').addEventListener('click', () => {
  if (moveSocket?.connected) {
    const option = document.querySelector('.ride-option.selected');
    moveSocket.emit('ride:request', {
      type: option?.querySelector('b')?.textContent || 'MoveX',
      fare: Number(option?.dataset.price || 0),
      pickup: document.querySelector('#pickup').value || 'Current location',
      destination: document.querySelector('#destination').value
    });
  }
});
document.querySelector('#closeTripStatus').addEventListener('click', () => document.querySelector('#tripStatusCard').classList.remove('open'));
if (localStorage.getItem('move_token')) window.connectMoveSocket();

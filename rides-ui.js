(() => {
  const activityButton = document.querySelector('[data-view="activity"]');
  const historyCard = document.querySelector('.history-card');
  const token = () => localStorage.getItem('move_token');
  const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

  async function loadHistory() {
    if (!token()) return;
    historyCard.innerHTML = '<div class="history-date">LOADING YOUR RIDES…</div>';
    try {
      const response = await fetch('/api/rides', { headers: { Authorization: `Bearer ${token()}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      if (!data.rides.length) {
        historyCard.innerHTML = '<div class="empty-rides"><b>No rides yet</b><span>Your booked rides will appear here.</span></div>';
        return;
      }
      historyCard.innerHTML = data.rides.map((ride) => {
        const date = new Date(ride.createdAt).toLocaleDateString('en-BD', { month: 'short', day: 'numeric' }).toUpperCase();
        const status = ride.status.replace('_', ' ');
        return `<div class="history-date">${date} · ${escapeHtml(status)}</div><div class="trip-row"><span class="trip-icon">⌖</span><div><b>${escapeHtml(ride.destination.label)}</b><small>${escapeHtml(ride.serviceType)} · ${escapeHtml(ride.pickup.label)}</small></div><strong>৳ ${Number(ride.fare).toLocaleString()}</strong></div>`;
      }).join('');
    } catch (error) {
      historyCard.innerHTML = `<div class="empty-rides"><b>Could not load rides</b><span>${escapeHtml(error.message || 'Please try again.')}</span></div>`;
    }
  }
  activityButton.addEventListener('click', loadHistory);
})();

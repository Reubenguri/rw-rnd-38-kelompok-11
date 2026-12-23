const tbody = document.getElementById('feedbackBody');
const emptyState = document.getElementById('emptyState');
const statusFilter = document.getElementById('statusFilter');
const refreshBtn = document.getElementById('refreshBtn');
const alertBox = document.getElementById('alert');

function showAlert(message, type) {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
  clearTimeout(showAlert.timer);
  showAlert.timer = setTimeout(() => alertBox.classList.add('hidden'), 3000);
}

// Buat elemen dengan textContent (aman dari XSS)
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function updateStats(items) {
  const open = items.filter((f) => f.status === 'open').length;
  const avg = items.length
    ? (items.reduce((sum, f) => sum + Number(f.rating), 0) / items.length).toFixed(1)
    : '-';
  document.getElementById('statTotal').textContent = items.length;
  document.getElementById('statOpen').textContent = open;
  document.getElementById('statResolved').textContent = items.length - open;
  document.getElementById('statAvg').textContent = avg;
}

function renderRow(item) {
  const tr = document.createElement('tr');

  tr.appendChild(el('td', item.name));
  tr.appendChild(el('td', item.eventName));

  const rating = Number(item.rating) || 0;
  const ratingTd = el('td');
  const stars = el('span', '★'.repeat(rating) + '☆'.repeat(5 - rating), 'rating');
  stars.title = `${rating}/5`;
  ratingTd.appendChild(stars);
  tr.appendChild(ratingTd);

  tr.appendChild(el('td', item.comment || '-', 'comment'));

  const statusTd = el('td');
  statusTd.appendChild(el('span', item.status, `badge ${item.status}`));
  tr.appendChild(statusTd);

  const actionsTd = el('td', undefined, 'actions');
  const nextStatus = item.status === 'open' ? 'resolved' : 'open';
  const toggleBtn = el('button', item.status === 'open' ? 'Resolve' : 'Reopen', 'btn btn-sm btn-outline');
  toggleBtn.addEventListener('click', () => updateStatus(item.id, nextStatus));
  const deleteBtn = el('button', 'Hapus', 'btn btn-sm btn-danger');
  deleteBtn.addEventListener('click', () => deleteFeedback(item));
  actionsTd.append(toggleBtn, deleteBtn);
  tr.appendChild(actionsTd);

  return tr;
}

async function loadFeedback() {
  try {
    // Ambil semua data untuk statistik, filter di sisi klien untuk tabel
    const res = await fetch('/api/feedback');
    if (!res.ok) throw new Error('Gagal memuat data.');
    const items = await res.json();

    updateStats(items);

    const filter = statusFilter.value;
    const visible = filter ? items.filter((f) => f.status === filter) : items;

    tbody.replaceChildren(...visible.map(renderRow));
    emptyState.classList.toggle('hidden', visible.length > 0);
  } catch (err) {
    showAlert(err.message || 'Tidak dapat terhubung ke server.', 'error');
  }
}

async function updateStatus(id, status) {
  try {
    const res = await fetch(`/api/feedback/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Gagal mengubah status.');
    showAlert(`Status diubah menjadi "${status}".`, 'success');
    loadFeedback();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function deleteFeedback(item) {
  if (!confirm(`Hapus feedback dari ${item.name}?`)) return;
  try {
    const res = await fetch(`/api/feedback/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Gagal menghapus feedback.');
    showAlert('Feedback berhasil dihapus.', 'success');
    loadFeedback();
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

statusFilter.addEventListener('change', loadFeedback);
refreshBtn.addEventListener('click', loadFeedback);
loadFeedback();

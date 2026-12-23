const form = document.getElementById('feedbackForm');
const alertBox = document.getElementById('alert');
const submitBtn = document.getElementById('submitBtn');

function showAlert(message, type) {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
}

function validate(data) {
  if (!data.name) return 'Nama wajib diisi.';
  if (!data.eventName) return 'Nama event wajib diisi.';
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
    return 'Pilih rating antara 1 sampai 5.';
  }
  return null;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = {
    name: form.name.value.trim(),
    eventName: form.eventName.value.trim(),
    rating: Number(form.rating.value),
    comment: form.comment.value.trim()
  };

  const error = validate(data);
  if (error) {
    showAlert(error, 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Mengirim...';

  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();

    if (!res.ok) {
      showAlert(result.error || 'Gagal mengirim feedback.', 'error');
      return;
    }

    showAlert(`Terima kasih, ${result.name}! Feedback kamu sudah terkirim.`, 'success');
    form.reset();
  } catch (err) {
    showAlert('Tidak dapat terhubung ke server. Coba lagi nanti.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Kirim Feedback';
  }
});

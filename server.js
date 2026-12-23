const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'feedback.json');
const VALID_STATUS = ['open', 'resolved'];

const SEED_DATA = [
  {
    id: 'seed-1',
    name: 'Andi Pratama',
    eventName: 'BNCC Tech Talk: Intro to Web Development',
    rating: 5,
    comment: 'Materinya jelas dan pembicaranya interaktif. Mau ada sesi lanjutan!',
    status: 'open'
  },
  {
    id: 'seed-2',
    name: 'Siti Rahmawati',
    eventName: 'Workshop Git & GitHub',
    rating: 4,
    comment: 'Praktiknya seru, tapi waktunya agak kurang untuk sesi tanya jawab.',
    status: 'resolved'
  },
  {
    id: 'seed-3',
    name: 'Kevin Wijaya',
    eventName: 'BNCC Gathering Alam Sutera',
    rating: 3,
    comment: 'Acaranya asik, tapi mic di ruangan sering putus-putus.',
    status: 'open'
  }
];

// ---------- Helper baca/tulis file JSON ----------
function writeData(items) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2) + '\n', 'utf8');
    return true;
  } catch (err) {
    console.error('Gagal menulis data:', err.message);
    return false;
  }
}

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeData(SEED_DATA);
      return [...SEED_DATA];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Gagal membaca data (file rusak?):', err.message);
    return [];
  }
}

// ---------- Middleware ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Routes ----------
app.get('/api/feedback', (req, res) => {
  const { status } = req.query;
  let items = readData();
  if (status) {
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: 'Query status harus "open" atau "resolved".' });
    }
    items = items.filter((item) => item.status === status);
  }
  res.json(items);
});

app.post('/api/feedback', (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const eventName = typeof body.eventName === 'string' ? body.eventName.trim() : '';
  const rating = Number(body.rating);
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

  const errors = [];
  if (!name) errors.push('name wajib diisi.');
  if (!eventName) errors.push('eventName wajib diisi.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('rating harus bilangan bulat 1-5.');
  }
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  const newItem = { id: crypto.randomUUID(), name, eventName, rating, comment, status: 'open' };
  const items = readData();
  items.push(newItem);
  if (!writeData(items)) return res.status(500).json({ error: 'Gagal menyimpan data.' });

  res.status(201).json(newItem);
});

app.put('/api/feedback/:id', (req, res) => {
  const { status } = req.body || {};
  if (!VALID_STATUS.includes(status)) {
    return res.status(400).json({ error: 'status harus "open" atau "resolved".' });
  }

  const items = readData();
  const item = items.find((f) => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Feedback tidak ditemukan.' });

  item.status = status;
  if (!writeData(items)) return res.status(500).json({ error: 'Gagal menyimpan data.' });

  res.json(item);
});

app.delete('/api/feedback/:id', (req, res) => {
  const items = readData();
  const index = items.findIndex((f) => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Feedback tidak ditemukan.' });

  const [removed] = items.splice(index, 1);
  if (!writeData(items)) return res.status(500).json({ error: 'Gagal menyimpan data.' });

  res.json({ message: 'Feedback dihapus.', item: removed });
});

// JSON body rusak -> 400, bukan crash
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Body JSON tidak valid.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
  console.log(`Form   : http://localhost:${PORT}/`);
  console.log(`Admin  : http://localhost:${PORT}/admin.html`);
});

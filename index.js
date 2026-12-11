import 'dotenv/config';
import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'okul';
const COLLECTION = 'ogrenciler';

// Bağlantıyı önbelleğe al (Vercel serverless ortamında her istekte yeniden bağlanmamak için)
let clientPromise;
async function getCollection() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI ortam değişkeni tanımlı değil.');
  }
  if (!clientPromise) {
    clientPromise = new MongoClient(MONGODB_URI).connect().catch((err) => {
      clientPromise = undefined;
      throw err;
    });
  }
  const client = await clientPromise;
  return client.db(DB_NAME).collection(COLLECTION);
}

function parseId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

function validate(body) {
  const ad = String(body.ad ?? '').trim();
  const soyad = String(body.soyad ?? '').trim();
  const numara = String(body.numara ?? '').trim();
  if (!ad || !soyad || !numara) {
    return { error: 'Ad, soyad ve numara alanları zorunludur.' };
  }
  return { data: { ad, soyad, numara } };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// LİSTELE
app.get('/api/ogrenciler', async (req, res, next) => {
  try {
    const col = await getCollection();
    const list = await col.find().sort({ _id: -1 }).toArray();
    res.json(list);
  } catch (err) {
    next(err);
  }
});

// EKLE (insertOne)
app.post('/api/ogrenciler', async (req, res, next) => {
  try {
    const { data, error } = validate(req.body);
    if (error) return res.status(400).json({ error });
    const col = await getCollection();
    const result = await col.insertOne({ ...data, eklenmeTarihi: new Date() });
    res.status(201).json({ _id: result.insertedId, ...data });
  } catch (err) {
    next(err);
  }
});

// GÜNCELLE (updateOne)
app.put('/api/ogrenciler/:id', async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    if (!_id) return res.status(400).json({ error: 'Geçersiz id.' });
    const { data, error } = validate(req.body);
    if (error) return res.status(400).json({ error });
    const col = await getCollection();
    const result = await col.updateOne({ _id }, { $set: data });
    if (result.matchedCount === 0) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    res.json({ _id, ...data });
  } catch (err) {
    next(err);
  }
});

// SİL (deleteOne)
app.delete('/api/ogrenciler/:id', async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    if (!_id) return res.status(400).json({ error: 'Geçersiz id.' });
    const col = await getCollection();
    const result = await col.deleteOne({ _id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Kayıt bulunamadı.' });
    res.json({ silindi: true });
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Sunucu hatası: ' + err.message });
});

// Lokalde çalıştırırken sunucuyu başlat; Vercel'de app dışa aktarılır
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Sunucu çalışıyor: http://localhost:${PORT}`));
}

export default app;

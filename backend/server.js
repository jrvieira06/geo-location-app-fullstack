require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const Place = require('./models/Place');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://joaoricardo:jr280706@cluster0.5hm31jz.mongodb.net/?appName=Cluster0';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Servir arquivos enviados (fotos)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Healthcheck
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Geo Backend API' });
});

// List all places
app.get('/api/places', async (req, res) => {
  try {
    const places = await Place.find().sort({ createdAt: -1 });
    res.json(places);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar registros' });
  }
});

// Create new place
app.post('/api/places', async (req, res) => {
  try {
    const { title, description, latitude, longitude, photo, laboratory } = req.body;

    if (!title || !description || latitude == null || longitude == null || !laboratory) {
      return res.status(400).json({ error: 'Campos obrigatórios: title, description, latitude, longitude, laboratory' });
    }

    // Se a foto vier como data URI (base64), decode e salve como arquivo em /uploads
    const { parseDataUri } = require('./utils/imageUtils');
    const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
    let photoUrl = null;
    if (photo) {
      // Caso já seja uma URL pública, apenas repassa
      if (typeof photo === 'string' && photo.startsWith('http')) {
        photoUrl = photo;
      } else if (typeof photo === 'string' && photo.startsWith('data:')) {
        const result = parseDataUri(photo, { maxSize: MAX_IMAGE_SIZE });
        if (!result.ok) {
          return res.status(400).json({ error: result.error });
        }
        const { buffer, ext } = result;
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, buffer);
        photoUrl = `${req.protocol}://${req.get('host')}/uploads/${filename}`;
      } else {
        // outros formatos (por ex. uri local do dispositivo), não podemos processar aqui — guarde como nulo
        photoUrl = null;
      }
    }

    const place = new Place({
      title,
      description,
      laboratory,
      latitude,
      longitude,
      photo: photoUrl,
    });

    await place.save();
    res.status(201).json(place);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao salvar registro' });
  }
});

mongoose
  .connect(MONGO_URI, { })
  .then(() => {
    console.log('MongoDB conectado');
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao conectar no MongoDB', err);
    process.exit(1);
  });

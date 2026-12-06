import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import einsaetzeRouter from './routes/einsaetze.routes.js';
import personenRouter from './routes/personen.routes.js';
import transportRouter from './routes/transport.routes.js';
import verpflegungRouter from './routes/verpflegung.routes.js';

// Umgebungsvariablen laden
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// Definition API Routes auf den Router.
app.use('/api/einsaetze', einsaetzeRouter);
app.use('/api/personen', personenRouter);
app.use('/api/transport', transportRouter);
app.use('/api/verpflegung', verpflegungRouter);

// Test-Route um zu prüfen ob die API "online" ist.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Backend ist erreichbar!'
  });
});

// Server starten
app.listen(PORT, () => {
  console.log(`Backend läuft auf http://localhost:${PORT}`);
});

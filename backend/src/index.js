import cors from 'cors';
import express from 'express';
import { getConfig } from './config.js';
import authRouter from './routes/auth.js';
import researchRouter from './routes/research.js';

const config = getConfig();
const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api', researchRouter);

app.use((err, _req, res, _next) => {
  res.status(err?.status || 500).json({
    error: err?.message || 'Internal server error',
  });
});

app.listen(config.port, () => {
  console.log(
    `MediScope AI backend listening on http://localhost:${config.port} (TinyFish key configured: ${Boolean(config.tinyfishApiKey)})`,
  );
});

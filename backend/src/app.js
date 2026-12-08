import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim().replace(/\/$/, ''))
  : null;

app.use(
  cors({
    origin: allowedOrigins || true,
  })
);

app.use(express.json());

app.use('/api', routes);

// Tratamento global de erros
app.use(errorHandler);

export default app;
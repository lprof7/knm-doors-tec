import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import fs from 'fs';

const envPath = path.join(__dirname, '../server/.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

import { showroomsRouter } from '../server/src/routes/showrooms.routes';
import { doorsRouter } from '../server/src/routes/doors.routes';
import { configRouter } from '../server/src/routes/config.routes';
import { visualizerRouter } from '../server/src/routes/visualizer.routes';
import { errorMiddleware } from '../server/src/middleware/error.middleware';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

app.use('/images', express.static(path.join(__dirname, '../server/data/images')));

app.use('/api/showrooms', showroomsRouter);
app.use('/api/doors', doorsRouter);
app.use('/api/config', configRouter);
app.use('/api/visualizer', visualizerRouter);

app.use(errorMiddleware);

export default app;

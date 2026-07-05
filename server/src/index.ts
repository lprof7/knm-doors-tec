import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { showroomsRouter } from './routes/showrooms.routes';
import { doorsRouter } from './routes/doors.routes';
import { configRouter } from './routes/config.routes';
import { visualizerRouter } from './routes/visualizer.routes';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Serve door images
app.use('/images', express.static(path.join(__dirname, '../data/images')));

// API Routes
app.use('/api/showrooms', showroomsRouter);
app.use('/api/doors', doorsRouter);
app.use('/api/config', configRouter);
app.use('/api/visualizer', visualizerRouter);

// Error Handling
app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Maison Élite Server is running on port ${port}`);
});

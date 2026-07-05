import { Router } from 'express';
import { debug, get, update } from '../controllers/config.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

export const configRouter = Router();

configRouter.get('/debug', debug);
configRouter.get('/', get);

// Admin-only endpoints
configRouter.put('/', authMiddleware, upload.single('logo'), update);

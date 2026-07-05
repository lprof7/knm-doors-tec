import { Router } from 'express';
import { list, getById, create, update, remove } from '../controllers/showrooms.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

export const showroomsRouter = Router();

showroomsRouter.get('/', list);
showroomsRouter.get('/:id', getById);

// Admin-only endpoints
showroomsRouter.post('/', authMiddleware, upload.single('image'), create);
showroomsRouter.put('/:id', authMiddleware, upload.single('image'), update);
showroomsRouter.delete('/:id', authMiddleware, remove);

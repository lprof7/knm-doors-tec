import { Router } from 'express';
import { list, getById, create, update, remove } from '../controllers/doors.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

export const doorsRouter = Router();

doorsRouter.get('/', list);
doorsRouter.get('/:id', getById);

// Admin-only endpoints
doorsRouter.post('/', authMiddleware, upload.single('image'), create);
doorsRouter.put('/:id', authMiddleware, upload.single('image'), update);
doorsRouter.delete('/:id', authMiddleware, remove);

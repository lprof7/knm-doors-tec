import { Router } from 'express';
import { compose } from '../controllers/visualizer.controller';

export const visualizerRouter = Router();

// Public composition endpoint
visualizerRouter.post('/compose', compose);

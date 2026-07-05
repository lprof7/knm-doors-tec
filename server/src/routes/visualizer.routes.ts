import { Router } from 'express';
import { compose, replicateCompose } from '../controllers/visualizer.controller';

export const visualizerRouter = Router();

visualizerRouter.post('/compose', compose);
visualizerRouter.post('/replicate-compose', replicateCompose);

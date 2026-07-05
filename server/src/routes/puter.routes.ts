import { Router } from 'express';
import { generate } from '../controllers/puter.controller';

export const puterRouter = Router();
puterRouter.post('/generate', generate);

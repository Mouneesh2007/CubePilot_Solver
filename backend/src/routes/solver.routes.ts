import { Router } from 'express';
import { solveCubeController } from '../controllers/solver.controller';

const router = Router();

router.post('/solve', solveCubeController);

export default router;

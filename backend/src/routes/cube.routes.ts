import { Router } from 'express';
import {
  convertCubeController,
  validateCubeController,
} from '../controllers/cube.controller';
import { solveCubeController } from '../controllers/solver.controller';

const router = Router();

router.post('/validate', validateCubeController);
router.post('/convert', convertCubeController);
router.post('/solve', solveCubeController);

export default router;

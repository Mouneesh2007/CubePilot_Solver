import { Router, Request, Response } from 'express';
import { isSolverReady } from '../services/solver.service';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'CubePilot Solver API',
    solverReady: isSolverReady(),
    timestamp: new Date().toISOString(),
  });
});

export default router;

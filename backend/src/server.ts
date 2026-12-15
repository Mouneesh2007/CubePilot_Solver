import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/health.routes';
import cubeRoutes from './routes/cube.routes';
import imageRoutes from './routes/image.routes';
import solverRoutes from './routes/solver.routes';
import { ensureSolverInitialized } from './services/solver.service';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Limit JSON payloads (base64 image detection supports up to ~15MB encoded)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// REST API routes
app.use('/api/health', healthRoutes);
app.use('/api/cube', cubeRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/solver', solverRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
  });
});

// Safe error handler (never leaks stack traces)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      error: 'Request payload exceeds maximum allowed size.',
    });
    return;
  }

  console.error('Unhandled backend error:', err instanceof Error ? err.message : err);
  res.status(500).json({
    success: false,
    error: 'An unexpected server error occurred.',
  });
});

export function startServer(): void {
  app.listen(PORT, () => {
    console.log(`CubePilot Solver API running on http://localhost:${PORT}`);
    // Pre-warm Kociemba lookup tables asynchronously so first solve is instant
    ensureSolverInitialized()
      .then(() => {
        console.log('Kociemba Two-Phase Solver tables initialized.');
      })
      .catch((err) => {
        console.error('Failed to pre-warm Kociemba solver:', err);
      });
  });
}

if (require.main === module) {
  startServer();
}

export default app;

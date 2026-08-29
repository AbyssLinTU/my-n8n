import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { AuthRouter, WorkflowRouter, ExecutionRouter, CredentialsRouter, UserRouter } from './routes/index.js';
import { errorHandler, rateLimiter } from './middlewares/index.js';
import { metricsHandler, metricsMiddleware } from './middlewares/metricsMiddleware.js';

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(metricsMiddleware);
app.use('/metrics', metricsHandler)
// Apply Redis Rate Limiting globally to all /api routes (100 req / minute per IP/user)
app.use('/api', rateLimiter({ limit: 100, windowSeconds: 60 }));
app.use('/api', AuthRouter);
app.use('/api', WorkflowRouter);
app.use('/api', CredentialsRouter);
app.use('/api', ExecutionRouter);
app.use('/api', UserRouter);

app.use(errorHandler);

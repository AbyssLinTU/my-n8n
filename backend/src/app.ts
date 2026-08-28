import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { AuthRouter, WorkflowRouter, ExecutionRouter, CredentialsRouter, UserRouter } from './routes/index.js';
import { errorHandler, rateLimiter } from './middlewares/index.js';

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Apply Redis Rate Limiting globally to all /api routes (100 req / minute per IP/user)
app.use('/api', rateLimiter({ limit: 100, windowSeconds: 60 }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'my-n8n-backend',
    port: process.env.PORT || 4000,
    time: new Date(),
  });
});

app.use('/api', AuthRouter);
app.use('/api', WorkflowRouter);
app.use('/api', CredentialsRouter);
app.use('/api', ExecutionRouter);
app.use('/api', UserRouter);

app.use(errorHandler);

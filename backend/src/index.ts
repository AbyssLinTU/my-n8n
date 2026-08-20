import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import AuthRouter from './routes/AuthRouter';
import WorkflowRouter from './routes/WorkflowRouter';
import ExecutionRouter from './routes/ExecutionRouter';
import CredentialsRouter from './routes/CredentialsRouter';
import UserRouter from './routes/UserRouter';
import { errorHandler } from './middlewares/errorHandler';

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'my-n8n-backend', port: process.env.PORT || 4000, time: new Date() });
});

// Routers
app.use('/api', AuthRouter);
app.use('/api', WorkflowRouter);
app.use('/api', CredentialsRouter);
app.use('/api', ExecutionRouter);
app.use('/api', UserRouter);

// Centralized error handling middleware
app.use(errorHandler);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`🚀 Express backend running on port ${port}`));

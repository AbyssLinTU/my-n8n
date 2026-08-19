import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import WorkflowRouter from './routes/WorkflowRouter';
import ExecutionRouter from './routes/ExecutionRouter';
import CredentialsRouter from './routes/CredentialsRouter';
import UserRouter from './routes/UserRouter';
import { errorHandler } from './middlewares/errorHandler';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'my-n8n-backend', port: 4000, time: new Date() });
});

app.use('/api', WorkflowRouter);
app.use('/api', CredentialsRouter);
app.use('/api', ExecutionRouter);
app.use('/api', UserRouter);

// Centralized error handling middleware
app.use(errorHandler);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`🚀 Express backend running on port ${port}`));


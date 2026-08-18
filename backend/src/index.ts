import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'my-n8n-backend', port: 4000, time: new Date() });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`🚀 Express backend running on port ${port}`));

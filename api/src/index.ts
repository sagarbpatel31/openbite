import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import analyzeRouter from './routes/analyze';
import totalsRouter from './routes/totals';
import contributeRouter from './routes/contribute';
import publicRouter from './routes/public';
import snowflakeRouter from './routes/snowflake';
import gradientRouter from './routes/gradient';
import statusRouter from './routes/status';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/analyze', analyzeRouter);
app.use('/totals', totalsRouter);
app.use('/contribute', contributeRouter);
app.use('/public', publicRouter);
app.use('/snowflake', snowflakeRouter);
app.use('/gradient', gradientRouter);
app.use('/status', statusRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 OpenBite API server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
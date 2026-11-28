import express from 'express';
import cors from 'cors';
import apiRouter from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());

// Mount API Routes
app.use('/api', apiRouter);

// Global Error Handling Middleware
app.use(errorHandler);

export default app;

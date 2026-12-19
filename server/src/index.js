import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import api from './routes/api.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(helmet({ crossOriginResourcePolicy:{ policy:'cross-origin' } }));
app.use(cors({ origin:process.env.CLIENT_URL?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit:'1mb' }));
app.use(morgan('dev'));
app.use('/api/enquiries', rateLimit({ windowMs:15*60*1000, max:30, standardHeaders:true, legacyHeaders:false }));
app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/api', api);

app.use(errorHandler);

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(port, () => console.log(`SV Design API running on http://localhost:${port}`));
  })
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });

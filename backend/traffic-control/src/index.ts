import express from 'express';
import mongoose from 'mongoose';
import { connectToRedis } from './utils';

const app = express();
const PORT = 4001;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/nbo360')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Connect to Redis
connectToRedis();

app.get('/', (req, res) => {
  res.send('Traffic Control Service Running');
});

app.listen(PORT, () => {
  console.log(`🚦 Traffic Control running on http://localhost:${PORT}`);
});
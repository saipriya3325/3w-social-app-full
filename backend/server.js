require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');

const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set in environment variables.');
  // don't exit here to allow developer to run frontend-only for testing; remove if you prefer strict check
}

if (process.env.MONGODB_URI) connectDB(process.env.MONGODB_URI);

// middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);

// basic health
app.get('/', (req, res) => res.send('3W Social API is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

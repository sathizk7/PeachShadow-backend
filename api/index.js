require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bodyParser = require('body-parser');

const { connectDB } = require('../config/db');
const authRoutes = require('../routes/authRoutes');
const menuRoutes = require('../routes/menuRoutes');

connectDB();
const app = express();

app.use(bodyParser.json({ limit: '4mb' }));
app.use(helmet());
app.use(cors());

app.get('/', (req, res) => res.send('PeachShadow API service running'));

app.use('/v1/auth/', authRoutes);
app.use('/v1/menus/', menuRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(400).json({ message: err.message });
});

// Local dev: start a server only when not running on Vercel
const PORT = process.env.PORT || 5001;
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));
}

// Vercel serverless handler
module.exports = (req, res) => app(req, res);

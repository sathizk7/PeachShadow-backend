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

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));

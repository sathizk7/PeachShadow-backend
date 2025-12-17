require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

const run = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/kachabazar-auth';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const email = process.env.SEED_ADMIN_EMAIL || 'admin@themesbrand.com';
    const plainPassword = process.env.SEED_ADMIN_PASSWORD || '123456';

    const existing = await Admin.findOne({ email }).lean().exec();
    if (existing) {
      console.log('Admin already exists:', email);
      process.exit(0);
    }

    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync(plainPassword, salt);

    const admin = new Admin({
      name: 'Seed Admin',
      email,
      password: hashed,
      role: 'Admin',
      status: 'active',
    });

    await admin.save();
    console.log('Created admin:', email);
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin', err);
    process.exit(1);
  }
};

run();

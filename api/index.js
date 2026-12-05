const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const { connectDB } = require('../server/config/db');
const { createApp } = require('../server/app');

const app = createApp();
const wrapper = express();

// Ensure MongoDB is connected for /api/runs while keeping /api/health instant
wrapper.use('/api/runs', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

wrapper.use(app);

module.exports = wrapper;

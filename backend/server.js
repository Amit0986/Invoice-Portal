const express = require('express');
const cors = require('cors');
const multer = require('multer');
require('dotenv').config();
const db = require('./db');

const app = express();

// Logging middleware to log method and url of incoming requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

const corsOptions = {
  origin: 'http://localhost:5173', // frontend origin
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// Serve uploaded files with CORS headers
app.use('/uploads', express.static('uploads', {
  setHeaders: (res, path) => {
    res.set('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.set('Access-Control-Allow-Credentials', 'true');
  }
}));

// Routes
const path = require('path');
const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');
const bankAccountRoutes = require('./routes/bankAccounts');
const invoiceRoutes = require('./routes/invoices');
const hsnRoutes = require('./routes/hsn');

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/bank-accounts', bankAccountRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/hsn', hsnRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

// Serve frontend static files if in production or deployed
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

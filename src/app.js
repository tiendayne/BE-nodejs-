const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options(/(.*)/, cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health endpoint for browsers and deployment checks.
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API dang hoat dong',
    baseUrl: '/api/v1'
  });
});

// Browsers request this automatically when opening the server URL.
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.use('/api/v1', routes);

app.use((req, res, next) => {
  const error = new Error('Duong dan API khong ton tai!');
  error.statusCode = 404;
  next(error);
});

app.use(errorMiddleware);

module.exports = app;

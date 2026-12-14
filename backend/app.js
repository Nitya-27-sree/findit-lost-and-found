const express = require('express');
const cors = require('cors');
const itemRoutes = require('./routes/itemRoutes');
const notFoundMiddleware = require('./middleware/notFoundMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

// Allowed browser origins, e.g. CLIENT_URL=http://localhost:5173,https://findit.vercel.app
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // No Origin header = Postman, curl or server-to-server: allow.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      const err = new Error(`Origin ${origin} is not allowed by CORS`);
      err.status = 403;
      return callback(err, false);
    },
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'FindIt API is running' }));
app.use('/api/items', itemRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;

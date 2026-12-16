// Ensure JWT_SECRET is set before authRoutes evaluates process.env.JWT_SECRET
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'aurelia-dev-secret-change-in-production';
}

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aurelia-auth-api' });
});

app.get('/api/auth/google', (_req, res) => {
  res.status(200).send(
    '<html><body style="font-family:sans-serif;padding:2rem;"><h2>Google OAuth Demo Endpoint</h2><p>Connect Passport.js or Google Identity Services credentials here in production.</p><a href="http://localhost:5173">Return to Sign In</a></body></html>'
  );
});

app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`[auth-api] Listening on http://localhost:${PORT}`);
});

require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect Database asynchronously
connectDB();

const server = app.listen(PORT, () => {
  console.log(`[CivicAI Backend] Express server running on port ${PORT}`);
  console.log(`[CivicAI Backend] Health check available at http://localhost:${PORT}/health`);
});

process.on('unhandledRejection', (err) => {
  console.error('[CivicAI Backend] Unhandled Rejection:', err);
});

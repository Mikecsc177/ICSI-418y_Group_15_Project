require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.error('Missing MONGODB_URI or JWT_SECRET. Ask backend dev!');
    process.exit(1);
  }
  await connectDB(process.env.MONGODB_URI);
  app.listen(PORT, () => console.log(`Study Rabbit API is running on http://localhost:${PORT}`));
})();

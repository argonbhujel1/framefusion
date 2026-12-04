import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`Frame Fusion API listening on ${port}`)))
  .catch((error) => {
    console.error('Neon PostgreSQL connection failed:', error.message);
    process.exit(1);
  });

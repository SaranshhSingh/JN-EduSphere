import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import adminRoutes from './routes/adminRoutes.js'
import testRoutes from './routes/testRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import liveRoutes from './routes/liveRoutes.js';
import { handleWebhook } from './controllers/paymentController.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// CORS Configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Stripe webhook MUST be before express.json() to receive raw body
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Now apply JSON parsing for all other routes
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/edusphere')
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.error('MongoDB Connection Error:', err));



app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/live', liveRoutes);

// Import remaining routes after express.json()
import paymentRoutes from './routes/paymentRoutes.js';
import otpRoutes from './routes/otpRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import subcategoryRoutes from './routes/subcategoryRoutes.js';
import folderRoutes from './routes/folderRoutes.js';

app.use('/api/payments', paymentRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/folders', folderRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'EduSphere API Running',
    version: '1.0.0',
    features: [
      'Firebase Storage',
      'Stripe Payments (INR)',
      'YouTube Integration',
      'OTP Email Verification',
      'Test Series',
      'Live Classes',
      'Course Management'
    ]
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
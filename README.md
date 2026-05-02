<div align="center">

# 🎓 EduSphere

### *A Modern Learning Management System*

[![React](https://img.shields.io/badge/React-19.1.1-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express-5.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>🚀 Full-featured LMS for online education with course management, interactive tests, live classes, secure payments, and native Android app support.</strong>
</p>

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [API Reference](#-api-reference) • [Screenshots](#-screenshots) • [Contributing](#-contributing)

</div>

---

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

## ✨ Features

<div align="center">

### 👨‍🎓 Student Portal

</div>

| Feature | Description |
|---------|-------------|
| 📚 **Course Enrollment** | Browse, search, and enroll in courses (free or paid) with category filtering |
| 📝 **Online Tests** | Take timed tests with auto-submit, instant results, and detailed analytics |
| 🎥 **Video Learning** | Watch course videos (YouTube integration + direct uploads) |
| 📄 **Study Materials** | Download notes, PDFs, and study resources |
| 📺 **Live Classes** | Attend real-time sessions via YouTube Live integration |
| 💳 **Secure Payments** | Stripe & Razorpay integration for course purchases |
| 📊 **Progress Tracking** | View test scores, learning history, and performance stats |
| 👤 **Profile Management** | Update profile, change password, upload avatar |
| 🔔 **Announcements** | Stay updated with platform news and updates |
| 📱 **Mobile Responsive** | App-like experience with bottom navigation on mobile |

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

<div align="center">

### 👨‍💼 Admin Dashboard

</div>

| Feature | Description |
|---------|-------------|
| 👥 **Student Management** | View, search, and manage all registered students |
| 📚 **Course Management** | Create, edit, delete courses with categories & subcategories |
| 📁 **Folder System** | Organize course content into hierarchical folders |
| 📝 **Test Management** | Create tests manually or bulk import from CSV/Excel |
| 🎬 **Video Management** | Upload videos to Firebase or link YouTube content |
| 📄 **Notes Management** | Upload and organize study materials (PDFs) |
| 📺 **Live Classes** | Schedule classes or auto-sync from YouTube channel |
| 💰 **Payment Tracking** | View all transactions, revenue analytics, and refunds |
| 📊 **Analytics Dashboard** | Monitor platform statistics and user engagement |
| 📢 **Announcements** | Create and manage platform-wide announcements |
| ⚙️ **Settings** | Configure platform settings, payment gateways, and more |

---

<img src="https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif" width="100%">

## 🛠 Tech Stack

<div align="center">

### Frontend
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=flat-square&logo=react-router&logoColor=white)

### Backend
![Node.js](https://img.shields.io/badge/Node.js_18+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose_8-880000?style=flat-square&logoColor=white)

### Services & APIs
![Firebase](https://img.shields.io/badge/Firebase_Storage-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Stripe](https://img.shields.io/badge/Stripe-008CDD?style=flat-square&logo=stripe&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-0C2451?style=flat-square&logo=razorpay&logoColor=white)
![YouTube API](https://img.shields.io/badge/YouTube_API-FF0000?style=flat-square&logo=youtube&logoColor=white)

### Mobile
![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=flat-square&logo=capacitor&logoColor=white)
![Android](https://img.shields.io/badge/Android-3DDC84?style=flat-square&logo=android&logoColor=white)

</div>

---

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

## 📁 Project Structure

```
EduSphere/
├── 📂 client/                    # React Frontend
│   ├── 📂 public/                # Static assets
│   ├── 📂 src/
│   │   ├── 📂 components/        # Reusable components
│   │   │   ├── 📂 admin/         # Admin-specific components
│   │   │   ├── 📂 common/        # Shared components
│   │   │   └── 📂 student/       # Student-specific components
│   │   ├── 📂 context/           # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CourseContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── 📂 hooks/             # Custom React hooks
│   │   ├── 📂 layouts/           # Layout components
│   │   ├── 📂 pages/             # Page components
│   │   │   ├── 📂 admin/         # Admin pages (27 pages)
│   │   │   ├── 📂 public/        # Public pages
│   │   │   └── 📂 student/       # Student pages (17 pages)
│   │   ├── 📂 routes/            # Route configurations
│   │   ├── 📂 styles/            # Global styles
│   │   └── 📂 utils/             # Utility functions
│   ├── capacitor.config.ts       # Capacitor config
│   ├── package.json
│   └── vite.config.js
│
├── 📂 server/                    # Node.js Backend
│   ├── 📂 config/                # Configuration files
│   │   ├── db.js                 # MongoDB connection
│   │   ├── firebase.js           # Firebase Admin SDK
│   │   ├── razorpay.js           # Razorpay config
│   │   └── stripe.js             # Stripe config
│   ├── 📂 controllers/           # Route controllers
│   ├── 📂 middlewares/           # Express middlewares
│   │   ├── authMiddleware.js     # JWT authentication
│   │   ├── errorHandler.js       # Error handling
│   │   ├── multer.js             # File upload
│   │   └── rateLimiter.js        # Rate limiting
│   ├── 📂 models/                # Mongoose schemas
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Test.js
│   │   ├── Video.js
│   │   ├── Note.js
│   │   ├── LiveClass.js
│   │   ├── Payment.js
│   │   └── ... (15 models)
│   ├── 📂 routes/                # API routes
│   ├── 📂 utils/                 # Utility functions
│   ├── server.js                 # Entry point
│   └── package.json
│
├── 📂 android/                   # Android app (Capacitor)
├── LICENSE
└── README.md
```

---

<img src="https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif" width="100%">

## 🚀 Installation

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **MongoDB** 7.0+ ([Download](https://www.mongodb.com/try/download/community) or use [Atlas](https://www.mongodb.com/atlas))
- **Git** ([Download](https://git-scm.com/))

### Required API Keys

| Service | Required For | Get Keys |
|---------|--------------|----------|
| MongoDB | Database | [MongoDB Atlas](https://www.mongodb.com/atlas) |
| Firebase | File Storage | [Firebase Console](https://console.firebase.google.com/) |
| Stripe | Payments | [Stripe Dashboard](https://dashboard.stripe.com/) |
| Razorpay | Payments (India) | [Razorpay Dashboard](https://dashboard.razorpay.com/) |
| YouTube API | Video Integration | [Google Cloud Console](https://console.cloud.google.com/) |

---

### 📥 Step 1: Clone Repository

```bash
git clone https://github.com/CipherYuvraj/EduSphere.git
cd EduSphere
```

---

### ⚙️ Step 2: Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install
```

Create `.env` file in `/server` directory:

```env
# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/EduSphere

# Server
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here

# Admin
ADMIN_SECRET_KEY=your_admin_secret_key

# Email (Gmail SMTP)
Gmail=your.email@gmail.com
Password=your_app_password

# Firebase
FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app

# YouTube API
YOUTUBE_API_KEY=your_youtube_api_key
YOUTUBE_CLIENT_ID=your_client_id
YOUTUBE_CLIENT_SECRET=your_client_secret
YOUTUBE_CHANNEL_ID=your_channel_id

# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

---

### 🎨 Step 3: Frontend Setup

```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install
```

Create `.env` file in `/client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
```

Start the development server:

```bash
npm run dev
```

---

### 👤 Step 4: Create Admin Account

```bash
cd ../server

# Create default admin (admin@edusphere.com / admin123)
node createAdmin.js
```

---

### ✅ Step 5: Access the Application

| Portal | URL |
|--------|-----|
| 🌐 **Frontend** | http://localhost:5173 |
| ⚙️ **Backend API** | http://localhost:5000 |
| 👨‍💼 **Admin Login** | http://localhost:5173/admin/login |

---

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

## 📱 Android App Build

Build native Android app using Capacitor:

```bash
cd client

# Build React app
npm run build

# Sync with Android
npm run android:build

# Open in Android Studio
npm run android:open
```

> 📖 See [`ANDROID_BUILD_GUIDE.md`](ANDROID_BUILD_GUIDE.md) for detailed instructions.

---

<img src="https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif" width="100%">

## 📡 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | User login |
| `POST` | `/api/auth/admin/login` | Admin login |
| `GET` | `/api/auth/me` | Get current user |
| `POST` | `/api/auth/forgot-password` | Send reset email |
| `POST` | `/api/auth/reset-password` | Reset password |

### Courses

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/courses` | Get all courses |
| `GET` | `/api/courses/:id` | Get course by ID |
| `POST` | `/api/courses` | Create course (Admin) |
| `PUT` | `/api/courses/:id` | Update course (Admin) |
| `DELETE` | `/api/courses/:id` | Delete course (Admin) |
| `POST` | `/api/courses/:id/enroll` | Enroll in course |

### Tests

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tests` | Get all tests |
| `GET` | `/api/tests/:id` | Get test by ID |
| `POST` | `/api/tests` | Create test (Admin) |
| `POST` | `/api/tests/:id/submit` | Submit test answers |
| `GET` | `/api/results` | Get user results |

### Videos & Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/videos` | Get all videos |
| `POST` | `/api/videos` | Upload video (Admin) |
| `GET` | `/api/notes` | Get all notes |
| `POST` | `/api/notes` | Upload note (Admin) |

### Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/payments/create-intent` | Create Stripe payment intent |
| `POST` | `/api/payments/razorpay/order` | Create Razorpay order |
| `POST` | `/api/payments/verify` | Verify payment |
| `GET` | `/api/payments` | Get payment history |

---

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

## 🧪 Testing

### Test Payment Cards

**Stripe Test Cards:**
| Card Number | Description |
|-------------|-------------|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0000 0000 0002` | Card declined |
| `4000 0025 0000 3155` | Requires authentication |

> Use any future expiry date and any 3-digit CVC.

**Razorpay Test:**
- Use test mode credentials from Razorpay dashboard

### CSV Test Import

Use the included `sample_tests.csv` for bulk test creation:

```csv
title,description,category,duration,totalMarks,question,options,correctAnswer,marks,subject
Math Test,Basic math,Mathematics,30,100,What is 2+2?,"1,2,3,4",4,5,Arithmetic
```

---

<img src="https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif" width="100%">

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) | Production deployment instructions |
| [`ANDROID_BUILD_GUIDE.md`](ANDROID_BUILD_GUIDE.md) | Android app build guide |
| [`ADMIN_TEST_GUIDE.md`](ADMIN_TEST_GUIDE.md) | Admin panel testing guide |
| [`server/SETUP.md`](server/SETUP.md) | Server setup instructions |

---

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%">

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

## 💖 Acknowledgements

Special thanks to all the open-source libraries and tools that made this project possible.

---

<img src="https://user-images.githubusercontent.com/74038190/212284158-e840e285-664b-44d7-b79b-e264b5e54825.gif" width="400">

### Made with ❤️ for Education

**⭐ Star this repository if you found it helpful!**

[![GitHub stars](https://img.shields.io/github/stars/CipherYuvraj/EduSphere?style=social)](https://github.com/CipherYuvraj/EduSphere)
[![GitHub forks](https://img.shields.io/github/forks/CipherYuvraj/EduSphere?style=social)](https://github.com/CipherYuvraj/EduSphere)

</div>

---

<div align="center">
  <sub>Built with 🔥 by <a href="https://github.com/CipherYuvraj">CipherYuvraj</a></sub>
</div>

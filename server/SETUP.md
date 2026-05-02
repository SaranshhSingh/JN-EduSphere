 EduSphere Server Setup

## Environment Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update all the values in `.env` with your actual credentials

## Setup Scripts

### Update Razorpay Settings
Updates the database with Razorpay credentials from `.env`:
```bash
node updateRazorpay.js
```

### Create Admin User
Creates an admin account (email: admin@edusphere.com, password: admin123):
```bash
node createAdmin.js
```

### Delete Admin User
Removes the admin account:
```bash
node deleteAdmin.js
```

## Security Notes

⚠️ **IMPORTANT**: 
- Never commit `.env` file to Git
- Never commit API keys or secrets in code files
- All sensitive data should be in `.env` only
- The setup scripts read credentials from `.env` file

## Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

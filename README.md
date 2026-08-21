# PlantScan: Advanced Plant Analysis Tool

## Overview

PlantScan is an AI-powered web application that enables users to upload plant images and receive instant, detailed analysis. Leveraging Google Gemini AI, the tool identifies plant species, assesses health, and provides personalized care recommendations. Users can download comprehensive PDF reports for documentation or sharing.

## Project Structure

The project is cleanly split into two top-level directories:

```
PlantScan/
├── backend/                  # Server-side code
│   ├── middleware/           # Express middleware (auth checks)
│   ├── models/               # MongoDB Mongoose models (User)
│   ├── routes/               # Express route handlers (auth, scan)
│   ├── app.js                # Express app entry point
│   └── package.json          # Backend dependencies
├── frontend/                 # Client-side code (Vanilla JS)
│   ├── css/                  # Extracted CSS stylesheets
│   │   ├── main.css          # Main application styles
│   │   └── auth.css          # Authentication UI styles
│   ├── js/                   # Vanilla JavaScript modules
│   │   ├── components/       # UI components (navbar)
│   │   ├── pages/            # Page renderers (home, login, signup, forgot, reset)
│   │   ├── services/         # API fetch client
│   │   └── app.js            # App initializer & router
│   ├── index.html            # Minimal semantic HTML shells
│   ├── login.html
│   ├── signup.html
│   ├── forgot.html
│   ├── reset.html
│   └── package.json          # Frontend scripts
├── scripts/                  # Utility automation scripts
│   └── restart-server.ps1    # PowerShell server restart helper
├── package.json              # Root project scripts & orchestration
├── vercel.json               # Vercel deployment configuration
└── README.md
```

## Features

- **AI-Driven Plant Identification:** Utilizes Google Gemini Flash model for accurate species recognition.
- **Health Assessment:** Analyzes plant condition and highlights potential issues.
- **Care Recommendations:** Offers tailored advice for optimal plant care.
- **PDF Report Generation:** Exports analysis and images to professional PDF documents.
- **Vanilla JS Dynamic UI:** 100% framework-free, standard DOM API rendering with smooth transitions and real-time password strength meter.
- **Fast Processing:** Sub-3-second response times with secure session handling.

## Technology Stack

- **Backend:** Node.js, Express.js, MongoDB (Mongoose), Passport.js, Multer, PDFKit, Google Generative AI SDK, Nodemailer / Resend.
- **Frontend:** Vanilla JavaScript (ES Modules, DOM APIs), CSS3, HTML5 semantic shells, FontAwesome.

## Getting Started

### Prerequisites

- Node.js (v18+) and npm installed
- Google Gemini API key
- MongoDB instance (local or MongoDB Atlas)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Tejasgupta74/PlantScan.git
   cd PlantScan
   ```

2. Install root & backend dependencies:
   ```bash
   npm install
   npm --prefix backend install
   ```

3. Configure environment variables in `.env` (in root or `backend/.env`):
   ```env
   PORT=5001
   MONGO_URI=mongodb://127.0.0.1:27017/plantscan
   SESSION_SECRET=your_session_secret
   GEMINI_API_KEY=your_google_gemini_api_key
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
   GOOGLE_SCRIPT_URL=your_otp_mail_service_url
   ```

### Running the Application

- **Start Full Application (Backend serves dynamic Vanilla JS Frontend):**
  ```bash
  npm start
  ```
  or with auto-reloading:
  ```bash
  npm run dev
  ```

- **Open in Browser:** Navigate to [http://localhost:5001](http://localhost:5001)

- **Optional Standalone Frontend Dev Server:**
  ```bash
  npm run dev:frontend
  ```

- **Restart Helper (Kills process on port 5001 and restarts):**
  ```bash
  npm run restart
  ```
  or PowerShell:
  ```powershell
  .\scripts\restart-server.ps1
  ```

## License

ISC

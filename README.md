# AI-Powered RFP Management System

A modern, full-stack web application that streamlines the Request for Proposal (RFP) procurement workflow using artificial intelligence. This system helps procurement managers create RFPs from natural language, manage vendors, send RFPs via email, automatically parse vendor responses, and compare proposals with AI-assisted recommendations.

## ✨ Features

- **🤖 AI-Powered RFP Creation**: Convert natural language descriptions into structured RFPs
- **📧 Email Integration**: Send RFPs to vendors and receive responses via email
- **🔍 Intelligent Parsing**: Automatically extract pricing, terms, and conditions from vendor responses
- **👥 Vendor Management**: Maintain vendor database with contact information and specialties
- **📱 Responsive Design**: Modern, professional UI that works on all devices

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **Material-UI (MUI)** - Component library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **date-fns** - Date formatting

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Prisma** - ORM and database toolkit
- **PostgreSQL** - Relational database
- **OpenAI GPT-4** - AI language model
- **Nodemailer** - Email sending
- **Zod** - Schema validation

### DevOps
- **Docker** - PostgreSQL containerization
- **Git** - Version control

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)

You'll also need:
- **OpenAI API Key** - [Get one here](https://platform.openai.com/api-keys)
- **Email Account** (Gmail recommended with App Password)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd rfp-management-system
```

### 2. Start PostgreSQL Database

```bash
# Start PostgreSQL using Docker Compose
docker-compose up -d

# Verify it's running
docker ps
```

The database will be available at `localhost:5432` with:
- Database: `rfp_system`
- User: `rfp_user`
- Password: `rfp_password`

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env file with your credentials:
# - DATABASE_URL (already configured for Docker)
# - OPENAI_API_KEY (your OpenAI API key)
# - EMAIL_* (your email SMTP settings)
```

**Email Configuration (Gmail Example):**

1. Enable 2-Factor Authentication on your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update `.env`:
   ```
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   EMAIL_FROM="RFP System <your-email@gmail.com>"
   ```

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with sample vendors
npm run db:seed

# Start backend server
npm run dev
```

Backend will be running at `http://localhost:5000`

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file (optional, defaults to localhost:5000)
copy .env.example .env

# Start frontend dev server
npm run dev
```

Frontend will be running at `http://localhost:5173`

## 📖 Usage Guide

### Creating an RFP

1. Navigate to **Create RFP** from the sidebar
2. Enter your procurement requirements in natural language, for example:
   ```
   I need to procure laptops and monitors for our new office. 
   Budget is $50,000 total. Need delivery within 30 days. 
   We need 20 laptops with 16GB RAM and 15 monitors 27-inch. 
   Payment terms should be net 30, and we need at least 1 year warranty.
   ```
3. Click **Create RFP** - AI will automatically extract structured data
4. Review the generated RFP details

### Sending RFPs to Vendors

1. Go to **Vendors** and add vendor information (or use pre-seeded vendors)
2. Open your RFP from the Dashboard
3. Select vendors to send the RFP to
4. Click **Send to Vendors** - emails will be sent automatically

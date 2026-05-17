# ☁️ CloudVault — Cloud-Based File Management System

A secure, full-stack file management web app with JWT authentication, AWS S3 storage, and automated CI/CD.

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router, Axios, React Dropzone |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Storage | AWS S3 (via AWS SDK v3) |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| Containerization | Docker + Docker Compose |
| CI/CD | GitHub Actions |

## 📁 Project Structure

```
cloud-file-manager/
├── backend/
│   ├── src/
│   │   ├── config/       # DB + S3 config
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Auth, upload, errors
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routes
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # FileCard, StatsBar
│   │   ├── context/      # AuthContext
│   │   ├── pages/        # Login, Register, Dashboard
│   │   ├── services/     # API calls (axios)
│   │   └── App.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .github/workflows/
│   └── ci-cd.yml         # CI/CD pipeline
├── docker-compose.yml
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- AWS account with S3 bucket
- Docker (optional)

---

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/cloud-file-manager.git
cd cloud-file-manager
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start
```

---

## 🐳 Run with Docker Compose

```bash
# Copy and fill in backend env file first
cp backend/.env.example backend/.env

# Start all services
docker compose up --build

# App: http://localhost:3000
# API: http://localhost:5000
```

---

## ☁️ AWS S3 Setup

1. Create an S3 bucket in the AWS Console
2. **Block all public access** (files are served via signed URLs)
3. Create an IAM user with this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

4. Copy the IAM user's Access Key ID and Secret into `backend/.env`

---

## 🔐 Backend Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `AWS_ACCESS_KEY_ID` | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret key |
| `AWS_REGION` | S3 bucket region |
| `AWS_S3_BUCKET_NAME` | S3 bucket name |
| `MAX_FILE_SIZE` | Max upload size in bytes (default: 50MB) |

---

## 🔄 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT |
| GET | `/api/auth/me` | Get current user (protected) |

### Files
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/files` | List files (with search, filter, pagination) |
| POST | `/api/files/upload` | Upload a file |
| GET | `/api/files/:id/download` | Get presigned download URL |
| DELETE | `/api/files/:id` | Delete file from S3 + DB |
| GET | `/api/files/stats` | Storage and usage stats |

---

## 🔁 CI/CD Pipeline (GitHub Actions)

The pipeline runs on every push:

1. **Test** — runs backend Jest tests + frontend build check
2. **Build & Push** — builds Docker images, pushes to GitHub Container Registry (main branch only)
3. **Deploy** — SSHes into your server and runs `docker compose up` (main branch only)

### GitHub Secrets Required

| Secret | Description |
|--------|-------------|
| `DEPLOY_HOST` | Your server IP or domain |
| `DEPLOY_USER` | SSH username |
| `DEPLOY_SSH_KEY` | Private SSH key (the server must have the public key) |

---

## ✨ Features

- 🔐 JWT-based authentication with bcrypt password hashing
- ☁️ AWS S3 file storage with presigned download URLs (private files)
- 📁 Upload, view, download, and delete files
- 🔍 Search and filter files by category
- 📊 Storage usage stats dashboard
- 🖱️ Drag-and-drop upload
- 🐳 Fully containerized with Docker
- 🔄 Automated CI/CD via GitHub Actions
- 🛡️ Security: Helmet, CORS, rate limiting

---

## 📤 Push to GitHub

```bash
cd cloud-file-manager
git init
git add .
git commit -m "feat: initial project setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cloud-file-manager.git
git push -u origin main
```

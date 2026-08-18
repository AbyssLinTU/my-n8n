# my-n8n

### 🚀 Architecture Overview
- **Frontend**: `http://localhost:3000` (Isolated `frontend/node_modules`)
- **Backend API**: `http://localhost:4000` (Isolated `backend/node_modules`)

### 🛠 Quick Start
```bash
# 1. Install all dependencies across each isolated folder
npm run install:all

# 2. Run both frontend and backend concurrently
npm run dev
```

# SehatLog - Detailed Setup Instructions

## System Requirements

- **Operating System**: Windows 10/11, macOS, or Linux
- **Python**: 3.8 or higher
- **Node.js**: 16.x or higher
- **MongoDB**: 4.4 or higher
- **RAM**: Minimum 4GB recommended
- **Disk Space**: At least 500MB free space

## Step-by-Step Installation Guide

### 1. Install Prerequisites

#### MongoDB Installation

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer and follow the setup wizard
3. Install as a Windows Service
4. MongoDB will start automatically on system boot

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

Verify MongoDB is running:
```bash
mongosh
# You should see MongoDB shell prompt
```

#### Python Installation

**Windows:**
1. Download Python from https://www.python.org/downloads/
2. Run installer and **CHECK** "Add Python to PATH"
3. Complete installation

**macOS:**
```bash
brew install python@3.11
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install python3 python3-pip python3-venv
```

Verify Python installation:
```bash
python --version  # Should show Python 3.8+
pip --version
```

#### Node.js Installation

**All Platforms:**
Download and install from https://nodejs.org/ (LTS version recommended)

Verify installation:
```bash
node --version  # Should show v16+
npm --version
```

### 2. Clone or Download Project

```bash
# If using git
git clone <repository-url>
cd SehatLog

# Or extract the ZIP file and navigate to the folder
cd SehatLog
```

### 3. Backend Setup

#### Step 3.1: Create Python Virtual Environment

```bash
cd backend
python -m venv venv
```

#### Step 3.2: Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

You should see `(venv)` prefix in your terminal.

#### Step 3.3: Install Python Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

Expected installation time: 2-5 minutes

If you encounter errors:
- On Windows, you may need to install Visual C++ Build Tools
- On Linux, install: `sudo apt-get install python3-dev build-essential`

#### Step 3.4: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env file (use notepad, nano, vim, or any text editor)
# Windows: notepad .env
# macOS/Linux: nano .env
```

Edit the `.env` file:
```
MONGO_URL=mongodb://localhost:27017
DATABASE_NAME=sehatlog
SECRET_KEY=your-secret-key-change-this-to-random-string
```

**Important**: Change `SECRET_KEY` to a long random string in production!

Generate a secure secret key:
```python
python -c "import secrets; print(secrets.token_hex(32))"
```

#### Step 3.5: Seed the Database

```bash
python seed_database.py
```

Expected output:
```
🌱 Seeding database...
   Clearing existing collections...
   Creating hospital...
   Creating users...
   Creating patient record...
   Creating clinical notes...
   Creating lab reports...
   Creating prescriptions...
   Creating documents...
✅ Database seeded successfully!

📋 Sample Credentials:
   Doctor:  doctor@citycare.com / doctor123
   Lab:     lab@citycare.com / lab123
   Admin:   admin@citycare.com / admin123
   Patient: patient@email.com / patient123

🏥 Hospital: CityCare Hospital (H001)
👤 Sample Patient: John Smith (P1001)
```

#### Step 3.6: Start Backend Server

```bash
cd app
python main.py
```

Expected output:
```
✅ Connected to MongoDB: sehatlog
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Keep this terminal window open**. The backend is now running on http://localhost:8000

Test the backend:
Open browser and visit http://localhost:8000
You should see:
```json
{
  "message": "SehatLog API is running",
  "version": "1.0.0",
  "status": "healthy"
}
```

### 4. Frontend Setup

Open a **NEW terminal window** (keep backend running).

#### Step 4.1: Navigate to Frontend Directory

```bash
cd SehatLog/frontend
```

#### Step 4.2: Install Node Dependencies

```bash
npm install
```

Expected installation time: 3-7 minutes

If you encounter errors:
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then run `npm install` again
- Ensure you have a stable internet connection

#### Step 4.3: Start Frontend Development Server

```bash
npm run dev
```

Expected output:
```
  VITE v5.0.8  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

**Keep this terminal window open**. The frontend is now running on http://localhost:5173

### 5. Access the Application

1. Open your web browser
2. Navigate to: **http://localhost:5173**
3. You should see the SehatLog home page

### 6. Testing the Application

#### Login as Doctor
1. Click "Get Started" or "Login"
2. Select "Doctor" role
3. Login with:
   - Email: `doctor@citycare.com`
   - Password: `doctor123`
4. Enter Patient ID: `P1001`
5. Try adding clinical notes and prescriptions

#### Login as Lab Technician
1. Logout and return to home
2. Select "Lab Technician" role
3. Login with:
   - Email: `lab@citycare.com`
   - Password: `lab123`
4. Enter Patient ID: `P1001`
5. Upload a lab report

#### Login as Admin
1. Logout and return to home
2. Select "Admin" role
3. Login with:
   - Email: `admin@citycare.com`
   - Password: `admin123`
4. View patient overview
5. Generate AI discharge draft

#### Login as Patient
1. Logout and return to home
2. Select "Patient" role
3. Login with:
   - Email: `patient@email.com`
   - Password: `patient123`
4. View all your medical records

## Troubleshooting

### Backend Issues

**Issue**: `ModuleNotFoundError: No module named 'fastapi'`
**Solution**: Make sure virtual environment is activated and run `pip install -r requirements.txt`

**Issue**: `pymongo.errors.ServerSelectionTimeoutError`
**Solution**: 
- Verify MongoDB is running: `mongosh`
- Check MONGO_URL in .env file
- Restart MongoDB service

**Issue**: Port 8000 already in use
**Solution**:
```bash
# Find process using port 8000
# Windows: netstat -ano | findstr :8000
# macOS/Linux: lsof -i :8000
# Kill the process or use different port in main.py
```

### Frontend Issues

**Issue**: `Error: ENOSPC: System limit for number of file watchers reached`
**Solution** (Linux only):
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

**Issue**: API calls failing with CORS errors
**Solution**: 
- Ensure backend is running on port 8000
- Check vite.config.js proxy settings
- Restart both frontend and backend

**Issue**: Port 5173 already in use
**Solution**: Kill the process or specify different port:
```bash
npm run dev -- --port 3000
```

### Database Issues

**Issue**: Cannot connect to MongoDB
**Solution**:
```bash
# Check MongoDB status
# Windows: services.msc -> MongoDB Server
# macOS: brew services list
# Linux: sudo systemctl status mongod

# Restart MongoDB
# Windows: Restart service in services.msc
# macOS: brew services restart mongodb-community
# Linux: sudo systemctl restart mongod
```

**Issue**: Seed script fails
**Solution**:
- Drop existing database: `mongosh` then `use sehatlog` then `db.dropDatabase()`
- Run seed script again
- Check MongoDB is accessible

## Production Deployment Checklist

- [ ] Change SECRET_KEY to strong random value
- [ ] Enable MongoDB authentication
- [ ] Set up MongoDB replica set for production
- [ ] Configure production CORS origins
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure environment-specific .env files
- [ ] Set up proper logging
- [ ] Implement rate limiting
- [ ] Set up database backups
- [ ] Configure monitoring and alerting
- [ ] Review and audit security settings
- [ ] Set up CI/CD pipeline
- [ ] Load test the application
- [ ] Document API for third-party integrations

## Development Tips

### Hot Reload
- Backend: Uvicorn auto-reloads on file changes
- Frontend: Vite has instant hot module replacement (HMR)

### API Documentation
Visit http://localhost:8000/docs for interactive API documentation (Swagger UI)

### Database GUI
Use MongoDB Compass (https://www.mongodb.com/products/compass) to view and manage data visually

### Debugging
- Backend: Add `import pdb; pdb.set_trace()` for breakpoints
- Frontend: Use browser DevTools (F12) and React DevTools extension

## Next Steps

1. Explore all four user roles
2. Test AI features (clinical summary, discharge draft)
3. Customize the UI in frontend/src/index.css
4. Add new features or modify existing ones
5. Review API endpoints in backend/app/routes/
6. Understand AI logic in backend/app/ai/clinical_ai.py

## Support

For additional help:
- Check README.md for feature documentation
- Review code comments in source files
- Check FastAPI docs: https://fastapi.tiangolo.com/
- Check React docs: https://react.dev/
- Check MongoDB docs: https://docs.mongodb.com/

---

**You're all set! Enjoy using SehatLog! 🏥**

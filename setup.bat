@echo off
echo ========================================
echo AI-Powered RFP Management System
echo Quick Start Script
echo ========================================
echo.

echo [1/4] Starting PostgreSQL Database...
docker-compose up -d
timeout /t 3 >nul

echo.
echo [2/4] Setting up Backend...
cd backend
if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
)

if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo.
    echo ⚠️  IMPORTANT: Please edit backend\.env with your:
    echo    - OPENAI_API_KEY
    echo    - EMAIL credentials
    echo.
    pause
)

echo Running database migrations...
call npm run prisma:generate
call npm run prisma:migrate

echo Seeding database...
call npm run db:seed

echo.
echo [3/4] Setting up Frontend...
cd ..\frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
)

echo.
echo [4/4] Setup Complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Edit backend\.env with your API keys
echo 2. Start Backend:  cd backend  ^&^& npm run dev
echo 3. Start Frontend: cd frontend ^&^& npm run dev
echo.
echo Backend will run on:  http://localhost:5000
echo Frontend will run on: http://localhost:5173
echo.
echo ========================================
pause

@echo off
echo Installing StockWise dependencies...
npm install
if not exist .env copy .env.example .env
echo.
echo Next:
echo 1. Run database\schema.sql in MySQL.
echo 2. Edit .env with your MySQL password and JWT secret.
echo 3. Run: npm run dev
pause

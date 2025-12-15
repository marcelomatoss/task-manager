@echo off
echo ========================================
echo   Task Manager - Setup Script
echo ========================================
echo.

REM Check if .env exists
if exist .env (
    echo [OK] .env file already exists
) else (
    echo [SETUP] Creating .env file from template...
    copy .env.example .env
    echo.
    echo [ACTION NEEDED] Please edit the .env file and add your MySQL password!
    echo File location: %cd%\.env
    echo.
    pause
)

echo.
echo ========================================
echo   Setting up MySQL Database
echo ========================================
echo.
echo This will create the 'task_manager' database.
echo You will need to enter your MySQL root password.
echo.
pause

mysql -u root -p < setup-database.sql

if %errorlevel% equ 0 (
    echo.
    echo [SUCCESS] Database created successfully!
    echo.
) else (
    echo.
    echo [ERROR] Failed to create database.
    echo Please check:
    echo   1. MySQL is installed and running
    echo   2. You entered the correct password
    echo   3. MySQL bin folder is in your PATH
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Next steps:
echo   1. Make sure your .env file has the correct MySQL password
echo   2. Run: npm run dev
echo   3. Open: http://localhost:3000
echo.
pause

@echo off
title Let's Meet Dating App
echo ========================================================
echo Starting Let's Meet Dating App (Backend + Frontend)
echo ========================================================

start "Let's Meet - Spring Boot Backend" cmd /k "cd /d %~dp0backend && run_backend.cmd"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

start "Let's Meet - Vite Frontend" cmd /k "cd /d %~dp0amoria-frontend && npm run dev"

echo ========================================================
echo Services are launching in separate windows:
echo - Frontend:    http://localhost:5173
echo - Backend API: http://localhost:8081
echo - Swagger UI:  http://localhost:8081/swagger-ui.html
echo ========================================================

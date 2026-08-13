@echo off
echo Starting Job Market Tracker...

:: Start backend
start "Backend" cmd /k "node server/index.js"

:: Wait 2 seconds for backend to start
timeout /t 2 /nobreak > nul

:: Start frontend
start "Frontend" cmd /k "cd client && npx vite"

:: Open browser
timeout /t 3 /nobreak > nul
start http://localhost:5173

echo Done! Both servers are running.
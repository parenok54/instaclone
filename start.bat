@echo off
echo Starting Docker containers (Postgres, Redis)...
docker compose up -d

echo Starting API on http://localhost:4000 ...
start "Instagram API" cmd /k "node apps/api/dist/main.js"

echo Starting Web on http://localhost:3000 ...
start "Instagram Web" cmd /k "npm.cmd run start --workspace apps/web"

echo.
echo All services started!
echo Open http://localhost:3000 in your browser.
pause

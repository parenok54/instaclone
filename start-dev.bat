@echo off
echo Starting Docker containers (Postgres, Redis)...
docker compose up -d

echo Starting API in Dev mode...
start "Instagram API (Dev)" cmd /k "npm.cmd run start:dev --workspace apps/api"

echo Starting Web in Dev mode...
start "Instagram Web (Dev)" cmd /k "npm.cmd run dev --workspace apps/web"

echo.
echo Development servers started!
echo Web: http://localhost:3000
echo API: http://localhost:4000
pause

@echo off
echo --- Ejecutando Migraciones de Base de Datos ---
cd backend
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
echo --- Migraciones completadas ---
pause

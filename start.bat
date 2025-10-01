@echo off
REM start.bat - instala deps e inicia o servidor
echo Instalando dependencias...
npm i mysql2 bcrypt dotenv

echo.
echo Iniciando servidor...
node index.js
pause

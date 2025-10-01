@echo off
REM scripts\setup-mysql.bat
REM Usa o cliente mysql instalado para rodar o setup-mysql.sql
REM Caminho padrão do MySQL Installer no Windows (ajuste se necessário):
set "MYSQLBIN=C:\Program Files\MySQL\MySQL Server 8.0\bin"

if not exist "%MYSQLBIN%\mysql.exe" (
  echo [ERRO] Nao encontrei o mysql.exe em "%MYSQLBIN%".
  echo Abra o MySQL Workbench ou ajuste a variavel MYSQLBIN neste arquivo .bat para o caminho correto.
  pause
  exit /b 1
)

echo.
echo Vai pedir a senha do usuario root do MySQL.
echo Se voce nao lembra, abra o MySQL Installer e redefina.
echo.

"%MYSQLBIN%\mysql.exe" -h 127.0.0.1 -P 3306 -u root -p < "%~dp0setup-mysql.sql"
if errorlevel 1 (
  echo.
  echo [ERRO] Falha ao executar setup SQL. Verifique senha/porta/servico MySQL.
  pause
  exit /b 1
)

echo.
echo [OK] Banco, usuario e permissoes configurados.
pause

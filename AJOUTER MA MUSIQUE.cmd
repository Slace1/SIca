@echo off
rem Ajoute ses propres mp3 et wav dans SICA. Glisser un dossier sur ce fichier.
cd /d "%~dp0serveur"
if "%~1"=="" (echo Glisser un dossier de musique sur ce fichier. & pause & exit /b 1)
set /p MAIL=Adresse mail du compte SICA : 
call npm run musique -- --dossier "%~1" --compte "%MAIL%"
pause

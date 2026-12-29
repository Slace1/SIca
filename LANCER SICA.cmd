@echo off
rem Lance SICA sur ce PC. Double-cliquer. Fermer la fenetre "SICA" pour arreter.
cd /d "%~dp0"
title SICA
where node >nul 2>nul || (echo Node.js est introuvable. L'installer depuis https://nodejs.org puis relancer. & pause & exit /b 1)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" || (echo Il faut Node 22.13 ou plus recent. & pause & exit /b 1)
if not exist node_modules (echo Premiere installation, une a deux minutes... & call npm install --no-fund --no-audit || goto rate)
if not exist serveur\node_modules (pushd serveur & call npm install --no-fund --no-audit & popd)
if not exist serveur\node_modules goto rate
call npm run build || goto rate
if exist serveur\donnees\musique-ok.txt goto servir
echo Une deuxieme fenetre va chercher soixante morceaux, electro et hard, sur Audius.
start "SICA - musique" cmd /c "timeout /t 6 >nul & cd serveur & call npm run musique -- --audius 60 && (echo ok> donnees\musique-ok.txt) & echo Recharger la page de SICA pour voir les morceaux. & pause"
:servir
start "" cmd /c "timeout /t 4 >nul & start http://localhost:8090"
cd serveur
call npm start
pause
exit /b 0
:rate
echo L'installation n'a pas abouti. Garder ce message et le montrer a Claude.
pause
exit /b 1

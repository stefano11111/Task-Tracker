@echo off
REM ===========================================================================
REM  avvia.bat  -  Avvia in locale il Task Tracker (backend Flask + frontend Vite)
REM
REM  DOVE METTERLO: nella RADICE del progetto, accanto a package.json.
REM  COME USARLO:   doppio clic. Apre due finestre (Backend e Frontend) e il
REM                 browser. Per FERMARE tutto: chiudi le due finestre.
REM
REM  Prerequisiti UNA-TANTUM (questo script NON li fa, vanno fatti la prima volta):
REM    - i file .jsx/.js gia' al loro posto dentro src/
REM    - backend\.venv creata, con le dipendenze installate
REM    - CORS_ORIGINS del backend include http://localhost:5173
REM ===========================================================================

REM Ci spostiamo nella cartella di QUESTO file (la radice del progetto),
REM cosi' lo script funziona da qualunque punto venga lanciato.
cd /d "%~dp0"

REM Prima volta: se manca node_modules, installiamo le dipendenze del frontend.
if not exist "node_modules" (
    echo [setup] Prima volta: installo le dipendenze del frontend...
    call npm install
    if errorlevel 1 (
        echo [errore] npm install non riuscito. Controlla Node/npm e riprova.
        pause
        exit /b 1
    )
)

REM --- Finestra 1: BACKEND ---------------------------------------------------
REM Entra in backend\, attiva la venv, avvia Flask. cmd /k tiene la finestra
REM aperta cosi' vedi i log del server.
echo [avvio] Backend Flask...
start "Task Tracker - Backend" cmd /k "cd backend && call .venv\Scripts\activate.bat && python app.py"

REM --- Finestra 2: FRONTEND --------------------------------------------------
REM Avvia il server di sviluppo Vite dalla radice del progetto.
echo [avvio] Frontend Vite...
start "Task Tracker - Frontend" cmd /k "npm run dev"

REM --- Browser ---------------------------------------------------------------
REM Diamo qualche secondo ai server per partire, poi apriamo il sito.
echo [attesa] Apro il browser tra pochi secondi...
timeout /t 5 /nobreak >nul
start "" http://localhost:5173

echo.
echo Pronto. Sono aperte due finestre: "Backend" e "Frontend".
echo Se la pagina mostra un errore, aspetta un attimo e ricarica (F5).
echo Per fermare tutto, chiudi le due finestre.

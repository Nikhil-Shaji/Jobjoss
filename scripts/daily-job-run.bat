@echo off
REM scripts/daily-job-run.bat - Automated Daily Job Ingestion for Nikhil
cd /d "c:\Users\nikhi\OneDrive\Desktop\jobjos"
set TS_NODE_COMPILER_OPTIONS={"module":"commonjs"}
echo Starting daily engineering job ingestion at %DATE% %TIME%...
npx ts-node scripts/run-ingestion.ts >> daily-ingestion.log 2>&1
echo Ingestion run finished with code %ERRORLEVEL% at %TIME%.

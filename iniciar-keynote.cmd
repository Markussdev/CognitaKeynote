@echo off
rem Atalho: serve dist/ localmente e abre a keynote. Ver scripts\iniciar-keynote.ps1.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\iniciar-keynote.ps1" %*

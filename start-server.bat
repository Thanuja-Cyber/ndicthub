@echo off
cd /d "%~dp0"
echo Open http://localhost:8080
(py server.py) || (python server.py)

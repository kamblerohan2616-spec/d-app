@echo off
echo ========================================================
echo Starting Let's Meet Spring Boot Backend on Port 8081...
echo ========================================================

set JAVA_EXE=
for /d %%D in ("C:\Users\Lenovo\.antigravity-ide\extensions\redhat.java-*") do (
    if exist "%%D\jre\25.0.4.1-win32-x86_64\bin\java.exe" set JAVA_EXE=%%D\jre\25.0.4.1-win32-x86_64\bin\java.exe
)
if "%JAVA_EXE%"=="" (
    for /d %%D in ("C:\Users\Lenovo\.vscode\extensions\redhat.java-*") do (
        if exist "%%D\jre\25.0.4.1-win32-x86_64\bin\java.exe" set JAVA_EXE=%%D\jre\25.0.4.1-win32-x86_64\bin\java.exe
    )
)
if "%JAVA_EXE%"=="" set JAVA_EXE=java

cd /d "%~dp0"
"%JAVA_EXE%" -cp "target/classes;target/unpacked/BOOT-INF/lib/*" com.letsmeet.LetsMeetApplication

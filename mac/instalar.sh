#!/bin/bash
# Instala a barra do BMX Vida de Atleta no Mac. Baixa o Electron oficial, confere, monta o app e abre.
instalar(){
set -eE
trap 'echo; echo "Parou na linha $LINENO: $BASH_COMMAND"; echo "Mande um print desta tela."' ERR
V=45.8.3
NOME="BMX Vida de Atleta"
SITE="${BMX_SITE:-https://moraisstudio92-svg.github.io/BMXLIFE/mac}"
[ "$(uname)" = Darwin ] || { echo "Este instalador é só para Mac."; exit 1; }
M=$(sw_vers -productVersion | cut -d. -f1)
[ "$M" -ge 13 ] || { echo "Precisa do macOS 13 ou mais novo. Este Mac tem o $(sw_vers -productVersion)."; exit 1; }
if [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ]; then ARQ=arm64; SOMA=84f1ec67f762bcdefc201c230cbbf289259e9e095ff7327094f6a3c9776a9cb2; else ARQ=x64; SOMA=f95e531c5e2c6ecc4f867b9b8f3e5d636115e4f4cd55b34acc74ff43e6119a5b; fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
echo "1 de 3: baixando (uns 120 MB)..."
curl -fL# -o "$T/motor.zip" "https://github.com/electron/electron/releases/download/v$V/electron-v$V-darwin-$ARQ.zip"
curl -fsSL -o "$T/app.zip" "$SITE/app.zip"
confere(){ [ "$(shasum -a 256 "$1" | cut -d' ' -f1)" = "$2" ] || { echo "O arquivo baixado veio diferente do esperado. Rode o comando de novo."; exit 1; }; }
confere "$T/motor.zip" $SOMA
confere "$T/app.zip" f42e083260cfe3ac5d355e9c67afa8ede57943cd571ddcba519a4e84800dd1ee
echo "2 de 3: montando o app..."
ditto -xk "$T/motor.zip" "$T/m"; ditto -xk "$T/app.zip" "$T/a"
APP="$T/$NOME.app"; mv "$T/m/Electron.app" "$APP"; R="$APP/Contents/Resources"; I="$APP/Contents/Info.plist"
rm -f "$R/default_app.asar"; cp -R "$T/a/app" "$R/app"; cp "$T/a/icon.icns" "$R/bmx.icns"
plutil -replace CFBundleName -string "$NOME" "$I"
plutil -replace CFBundleDisplayName -string "$NOME" "$I"
plutil -replace CFBundleIdentifier -string br.com.moraisstudio.bmxvidadeatleta "$I"
plutil -replace CFBundleIconFile -string bmx.icns "$I"
plutil -remove CFBundleIconName "$I" 2>/dev/null || true
plutil -remove ElectronAsarIntegrity "$I" 2>/dev/null || true
xattr -cr "$APP"
codesign --force --deep --sign - "$APP"
echo "3 de 3: instalando..."
D=/Applications; [ -w "$D" ] || { D="$HOME/Applications"; mkdir -p "$D"; }
osascript -e "tell application id \"br.com.moraisstudio.bmxvidadeatleta\" to quit" >/dev/null 2>&1 || true
rm -rf "$D/$NOME.app"; ditto "$APP" "$D/$NOME.app"
sleep 1
open "$D/$NOME.app"
echo "Pronto. O jogo está na barra de baixo da tela e na pasta $D."
}
instalar

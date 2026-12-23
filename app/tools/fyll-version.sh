#!/usr/bin/env bash
# Skapar och fyller nästa App Store-version, ett steg i taget, och stannar vid första felet:  bash app/tools/fyll-version.sh 1.2
set -e; cd "$(dirname "$0")/../.."
A="node app/tools/asc-app.mjs"
$A nyversion --version "$1"; $A info; $A version; $A granskning; $A bilder --om

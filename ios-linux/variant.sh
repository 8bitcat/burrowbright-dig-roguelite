# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Burrowbright har bara en variant.
#   . ios-linux/variant.sh [burrowbright]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-burrowbright}
case "$VARIANT" in
  burrowbright) APPNAMN=Burrowbright; BUNDLE=io.eightbitcat.burrowbright; APPID=6849147299; NAMN="Burrowbright"; SCHEMA=burrowbright ;;
  *) echo "okänd variant «$VARIANT» (burrowbright)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA

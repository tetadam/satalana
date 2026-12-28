#!/bin/sh
# Pone en index.html una versión calculada del contenido de cada archivo, para que
# el navegador nunca mezcle archivos viejos y nuevos. Ejecutar antes de cada commit.
cd "$(dirname "$0")" || exit 1
for f in estilos.css datos.js app.js; do
  v=$(sha1sum "$f" | cut -c1-8)
  sed -i "s#\"$f\(?v=[0-9a-f]*\)\{0,1\}\"#\"$f?v=$v\"#" index.html
done

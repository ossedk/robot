set -eu
cd "$(dirname "$0")"
p=koncept/prototype
node_modules/.bin/esbuild "$p/game.mjs" --bundle --minify --format=iife --alias:three=./koncept/showcase/vendor/three/build/three.module.min.js --legal-comments=inline --outfile="$p/game.bundle.js"
mkdir -p koncept/release
zip -q -j -FS koncept/release/boltbound-crazygames.zip "$p"/{index.html,game.bundle.js,style.css} koncept/showcase/vendor/three/LICENSE
(cd "$p" && zip -q ../release/boltbound-crazygames.zip assets/sky.png)

#!/bin/sh
# Copies the parts of three.js the game uses into client/vendor so the client works as a plain static site.
set -e
cd "$(dirname "$0")/.."
mkdir -p client/vendor/three/build client/vendor/three/examples/jsm/geometries
cp node_modules/three/build/three.module.js client/vendor/three/build/
cp node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js client/vendor/three/examples/jsm/geometries/
cp node_modules/three/LICENSE client/vendor/three/

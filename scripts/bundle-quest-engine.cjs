// Regenerate this checked-in dependency only on engine upgrades.
// npm install --prefix /tmp/engine three@0.180.0 esbuild@0.25.12
// NODE_PATH=/tmp/engine/node_modules node scripts/bundle-quest-engine.cjs
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(path.dirname(require.resolve('three')),'..');
const out=path.join(__dirname,'../src/vendor');
const license=fs.readFileSync(path.join(root,'LICENSE'),'utf8');
if(require(path.join(root,'package.json')).version!=='0.180.0')throw Error('Expected Three r180');
fs.writeFileSync(path.join(out,'three.LICENSE.txt'),license);
const names=[
  'WebGLRenderer','Scene','OrthographicCamera','Fog','Group','Mesh','MeshStandardMaterial',
  'MeshBasicMaterial','MeshLambertMaterial','Color','HemisphereLight','DirectionalLight',
  'BufferGeometry','Float32BufferAttribute','BoxGeometry','CylinderGeometry','ConeGeometry',
  'SphereGeometry','TorusGeometry','IcosahedronGeometry','DodecahedronGeometry','Shape',
  'ExtrudeGeometry','Vector3','Vector2','Matrix3','Matrix4','Quaternion','CatmullRomCurve3',
  'FrontSide','DoubleSide','PCFSoftShadowMap','SRGBColorSpace','PlaneGeometry','RingGeometry',
  'LatheGeometry','OctahedronGeometry','TubeGeometry','ShapeGeometry','CircleGeometry'
];
require('esbuild').buildSync({
  stdin:{contents:'export {'+names.join(',')+'} from "./build/three.module.js"',resolveDir:root},
  outfile:path.join(out,'quest-three.min.js'),bundle:true,format:'iife',globalName:'QuestThree',
  target:'es2020',minify:true,legalComments:'none',banner:{js:'/*! three.js r180\n'+license+'*/'}
});
// Remove trailing whitespace in the embedded GLSL preprocessor lines.
const bundled=path.join(out,'quest-three.min.js');
fs.writeFileSync(bundled,fs.readFileSync(bundled,'utf8').replace(/[ \t]+$/gm,''));

'use strict';
// Decode Vision UI art (base64 in repo: snapshot push is UTF-8 only) into
// assets-vision-ui/ at Vercel build time. 34 hi-res WebP pages + 30 face crops.
// Legacy .jpg page art is ignored (superseded 2026-12-29 fit-screen fix).
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'vision-ui-assets-b64'),out=path.join(__dirname,'assets-vision-ui');
let n=0;
for(const f of fs.readdirSync(src)){
  if(!f.endsWith('.b64'))continue;
  const rel=f.slice(0,-4).replace(/__/g,'/');
  if(!rel.endsWith('.webp')&&!rel.startsWith('faces/'))continue;
  const dest=path.join(out,rel);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,Buffer.from(fs.readFileSync(path.join(src,f),'utf8').trim(),'base64'));
  n++;
}
console.log('vision-ui-decode: wrote',n,'assets');
if(n!==64){console.error('expected 64 assets, got',n);process.exit(1)}

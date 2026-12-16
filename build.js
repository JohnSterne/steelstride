#!/usr/bin/env node
// Bundles src/*.js into a single self-contained index.html (concatenated in filename order, one shared scope).
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'src');
const files=fs.readdirSync(dir).filter(f=>/^\d+_.*\.js$/.test(f)).sort();
const script=files.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('').replace(/\n$/,'');
const out=fs.readFileSync(path.join(dir,'template.html'),'utf8').replace('<!--SCRIPT-->',()=>script);
fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('built index.html from',files.length,'modules,',out.length,'bytes');

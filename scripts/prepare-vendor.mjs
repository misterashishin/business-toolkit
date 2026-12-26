import {cp,mkdir,rm,copyFile,access} from 'node:fs/promises';
const dest='public/vendor',source='node_modules/pdfjs-dist';
await rm(dest,{recursive:true,force:true});await mkdir(dest,{recursive:true});
await copyFile(source+'/build/pdf.worker.min.mjs',dest+'/pdf.worker.min.mjs');
for(const name of ['cmaps','standard_fonts','wasm']){try{await access(source+'/'+name);await cp(source+'/'+name,dest+'/'+name,{recursive:true})}catch{console.warn('Optional PDF.js assets not present:',name)}}
console.log('Bundled PDF worker and local rendering assets.');

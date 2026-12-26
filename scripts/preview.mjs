import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root=resolve('out');
const mime={'.xml':'application/xml; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.wasm':'application/wasm','.css':'text/css; charset=utf-8','.json':'application/json','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const port=Number(process.env.PORT||3000),base=process.env.NEXT_PUBLIC_BASE_PATH||'';
createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  let file;
  try{
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(base){if(path===base){res.writeHead(302,{Location:base+'/'});res.end();return}if(!path.startsWith(base+'/')){res.writeHead(404);res.end('Not found');return}path=path.slice(base.length)}
    file=resolve(root,'.'+path);
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);res.end();return}
    let info=await stat(file);
    if(info.isDirectory()){file=resolve(file,'index.html');info=await stat(file)}
    if(!info.isFile())throw new Error('Not a file');
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Content-Length':info.size,'Cache-Control':'no-cache'});
    if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found. Run npm run build first.')}
}).listen(port,'127.0.0.1',()=>console.log('Preview: http://localhost:'+port+base+'/'));

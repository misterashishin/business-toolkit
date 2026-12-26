export type Values=Record<string,string>;
export type Artifact={name:string;blob:Blob};
export type Output={summary:string;artifacts:Artifact[];text?:string;warning?:string};
export const LIMITS={fileBytes:40*1024*1024,totalBytes:100*1024*1024,files:25,pixels:24_000_000,rows:10000,cols:100,cells:250000,text:200000,pdfPages:150,rasterPages:30};
export function safeName(name:string){return (name.replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^[-.]+|[-.]+$/g,'').slice(0,80)||'output')}
export function ext(mime:string){return mime==='image/jpeg'?'jpg':mime==='image/webp'?'webp':'png'}
export function artifact(name:string,data:Blob|string|Uint8Array|ArrayBuffer,type='application/octet-stream'):Artifact{
 const blob=data instanceof Blob?data:new Blob([typeof data==='string'?data:data instanceof Uint8Array?new Uint8Array(data).buffer:data],{type});return{name,blob};
}
export function out(summary:string,artifacts:Artifact[]=[],text?:string,warning?:string):Output{return{summary,artifacts,text,warning}}
export function fileOutput(name:string,data:Blob|string|Uint8Array|ArrayBuffer,type:string,summary='Your file is ready.',warning?:string){return out(summary,[artifact(name,data,type)],undefined,warning)}
export function textOutput(name:string,text:string,summary='Your result is ready.',type='text/plain;charset=utf-8',warning?:string){return out(summary,[artifact(name,text,type)],text,warning)}
export function num(v:Values,key:string,min:number,max:number,integer=false){
 if(v[key]===undefined||v[key].trim()==='')throw new Error('Enter a value for '+key+'.');const n=Number(v[key]);if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))throw new Error('Invalid '+key+' value.');return n;
}
export function required(v:Values,key:string){const x=v[key]?.trim();if(!x)throw new Error('Enter '+key+'.');return x}
export function truth(v:Values,key:string){return v[key]==='true'}
export function mime(v:Values){if(!['image/jpeg','image/png','image/webp'].includes(v.format))throw new Error('Unsupported output image format.');return v.format}
export function requireFile(files:File[]){if(!files.length)throw new Error('Choose a file first.');return files[0]}
export function limitFiles(files:File[]){if(files.length>LIMITS.files)throw new Error('Select up to 25 files.');let total=0;for(const f of files){if(f.size>LIMITS.fileBytes)throw new Error('Each file must be 40 MB or smaller.');if(!f.size)throw new Error('An empty file was selected.');total+=f.size}if(total>LIMITS.totalBytes)throw new Error('Select at most 100 MB in total.')}
export async function inputText(files:File[],v:Values){const t=files.length?await files[0].text():v.content??'';if(t.length>LIMITS.text)throw new Error('Text exceeds 200,000 characters. Please split it into smaller parts.');if(!t.trim())throw new Error('Enter text or select a supported text file.');return t}
export function canvas(w:number,h:number){w=Math.round(w);h=Math.round(h);if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1||w>10000||h>10000||w*h>LIMITS.pixels)throw new Error('Image dimensions exceed the safe processing limit (24 megapixels). Resize the image first.');const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function context(c:HTMLCanvasElement){const x=c.getContext('2d',{willReadFrequently:false});if(!x)throw new Error('Canvas is not available in this browser.');return x}
export async function loadImage(f:File){
 if(!/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name)&&!/^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(f.type))throw new Error('Choose a JPG, PNG, WebP, GIF, BMP or AVIF image.');
 const url=URL.createObjectURL(f);
 try{
  const im=new Image();im.src=url;await im.decode();if(!im.naturalWidth||!im.naturalHeight)throw new Error('Invalid image.');
  if(im.naturalWidth*im.naturalHeight>LIMITS.pixels)throw new Error('Image exceeds 24 megapixels.');return im;
 }catch(e){throw new Error(e instanceof Error?e.message:'Unable to decode image.')}finally{URL.revokeObjectURL(url)}
}
export function drawImage(im:HTMLImageElement,w=im.naturalWidth,h=im.naturalHeight,background?:string){const c=canvas(w,h),x=context(c);if(background){x.fillStyle=background;x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);return c}
export function cover(im:HTMLImageElement,w:number,h:number,bg='#ffffff',zoom=1,vertical=.5){const c=canvas(w,h),x=context(c);x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight)*zoom;const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;x.drawImage(im,(w-dw)/2,(h-dh)*vertical,dw,dh);return c}
export async function toBlob(c:HTMLCanvasElement,type:string,quality=.9){
 let source=c;if(type==='image/jpeg'){source=canvas(c.width,c.height);const x=context(source);x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);x.drawImage(c,0,0)}
 const result=await new Promise<Blob|null>((resolve)=>source.toBlob(resolve,type,quality));if(!result||result.type!==type)throw new Error('This browser does not support the selected image encoding.');return result;
}
export function readAsDataURL(f:Blob){return new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new Error('Could not read the file.'));r.readAsDataURL(f)})}
export function parsePages(input:string,count:number,allIfBlank=false){
 if(!input.trim()){if(allIfBlank)return Array.from({length:count},(_,i)=>i);throw new Error('Enter page numbers or ranges.')}
 const pages:number[]=[];for(const part of input.split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw new Error('Use page numbers or ranges, e.g. 1, 3-5.');const start=Number(m[1]),end=m[2]?Number(m[2]):start;if(start<1||end<start||end>count)throw new Error('Page range is outside this document.');for(let p=start;p<=end;p++){if(pages.includes(p-1))throw new Error('Do not repeat a page number.');pages.push(p-1)}}return pages;
}
export function safeCSVCell(s:string){return /^\s*[=+\-@\t\r]/.test(s)?"'"+s:s}
export function formatBytes(bytes:number){return bytes<1024?bytes+' B':bytes<1024*1024?(bytes/1024).toFixed(1)+' KB':(bytes/(1024*1024)).toFixed(1)+' MB'}
export const A4={width:595.28,height:841.89};
export function pageSize(orientation:string){return orientation==='landscape'?{width:A4.height,height:A4.width}:A4}
export const mmToPt=(n:number)=>n*72/25.4;

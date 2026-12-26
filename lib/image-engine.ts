import {artifact,canvas,context,cover,drawImage,ext,fileOutput,formatBytes,loadImage,mime,num,out,readAsDataURL,required,safeName,textOutput,toBlob,truth,type Output,type Values} from './engine-common';
export async function runImage(id:string,f:File,v:Values):Promise<Output>{
 const image=await loadImage(f),w=image.naturalWidth,h=image.naturalHeight,name=safeName(f.name);
 if(id==='img-meta-view'){
   const exifr=await import('exifr');
   let parsed:unknown={};try{parsed=await exifr.parse(f,{tiff:true,exif:true,gps:true,iptc:true,xmp:true,icc:true})??{}}catch{parsed={}}
   const result=JSON.stringify({filename:f.name,format:f.type||'unknown',bytes:f.size,width:w,height:h,metadata:parsed},(_,x)=>typeof x==='bigint'?String(x):x,2);
   return textOutput(name+'-metadata.json',result,'Image dimensions and available metadata.','application/json');
 }
 if(id==='img-meta-edit'){
   const {default:piexif}=await import('piexifjs');
   const url=await readAsDataURL(f);if(!url.startsWith('data:image/jpeg'))throw new Error('Select a JPEG file.');
   const tags=piexif.load(url),ifd=tags['0th']??{};tags['0th']=ifd;const map={description:piexif.ImageIFD.ImageDescription,artist:piexif.ImageIFD.Artist,copyright:piexif.ImageIFD.Copyright,software:piexif.ImageIFD.Software};
   let count=0;for(const [key,tag] of Object.entries(map)){if(v[key]?.trim()){if(/[^\x20-\x7e]/.test(v[key]))throw new Error('These EXIF fields support printable ASCII text.');ifd[tag]=v[key].slice(0,500);count++}}
   if(!count)throw new Error('Enter at least one metadata value.');
   const updated=piexif.insert(piexif.dump(tags),url);const bytes=Uint8Array.from(atob(updated.split(',')[1]),c=>c.charCodeAt(0));return fileOutput(name+'-metadata.jpg',bytes,'image/jpeg','JPEG metadata updated. Original pixels are unchanged.');
 }
 if(id==='passport-sheet'){
  const {PDFDocument}=await import('pdf-lib');const {A4,mmToPt}=await import('./engine-common');const wm=num(v,'widthMm',15,100),hm=num(v,'heightMm',15,100),gap=mmToPt(num(v,'gapMm',1,15)),copies=num(v,'copies',1,60,true);const pw=mmToPt(wm),ph=mmToPt(hm),margin=mmToPt(10);
  const cols=Math.max(1,Math.floor((A4.width-2*margin+gap)/(pw+gap))),rows=Math.max(1,Math.floor((A4.height-2*margin+gap)/(ph+gap)));const per=cols*rows;
  const c=cover(image,Math.round(wm*300/25.4),Math.round(hm*300/25.4));const doc=await PDFDocument.create();const embed=await doc.embedJpg(await (await toBlob(c,'image/jpeg',.95)).arrayBuffer());
  for(let start=0;start<copies;start+=per){const page=doc.addPage([A4.width,A4.height]);for(let i=0;i<Math.min(per,copies-start);i++){const col=i%cols,row=Math.floor(i/cols);page.drawImage(embed,{x:margin+col*(pw+gap),y:A4.height-margin-ph-row*(ph+gap),width:pw,height:ph})}}
  return fileOutput(name+'-id-photo-sheet.pdf',await doc.save(),'application/pdf',copies+' photos arranged at '+wm+' × '+hm+' mm.', 'Print at 100% / actual size. Verify the issuing authority’s requirements.');
 }
 let c:HTMLCanvasElement;let type='image/png',q=.92;
 if(id==='image-convert'||id==='img-meta-strip'){type=mime(v);q=num(v,'quality',1,100)/100;c=drawImage(image)}
 else if(id==='image-compress'){type=mime(v);q=num(v,'quality',1,100)/100;const cap=num(v,'maxSide',64,8000,true),ratio=Math.min(1,cap/Math.max(w,h));c=drawImage(image,Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)))}
 else if(id==='image-resize'){type=mime(v);const tw=num(v,'width',1,8000,true),th=num(v,'height',1,8000,true),scale=Math.min(tw/w,th/h);c=v.fit==='exact'?drawImage(image,tw,th):drawImage(image,Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)))}
 else if(id==='image-crop'){type=mime(v);const x=num(v,'x',0,8000,true),y=num(v,'y',0,8000,true),cw=num(v,'width',1,8000,true),ch=num(v,'height',1,8000,true);if(x+cw>w||y+ch>h)throw new Error('Crop extends beyond the '+w+' × '+h+' image.');c=canvas(cw,ch);context(c).drawImage(image,x,y,cw,ch,0,0,cw,ch)}
 else if(id==='image-rotate'){type=mime(v);const angle=num(v,'angle',0,270,true);if(angle%90)throw new Error('Use 90 degree increments.');c=canvas(angle%180?h:w,angle%180?w:h);const ctx=context(c);ctx.translate(c.width/2,c.height/2);ctx.scale(truth(v,'flipX')?-1:1,truth(v,'flipY')?-1:1);ctx.rotate(angle*Math.PI/180);ctx.drawImage(image,-w/2,-h/2)}
 else if(id==='bg-remove'){c=drawImage(image);const ctx=context(c),data=ctx.getImageData(0,0,w,h),pixels=data.data;const hex=v.background?.match(/^#[\da-f]{6}$/i)?v.background:'#ffffff';const r=v.mode==='corner'?pixels[0]:parseInt(hex.slice(1,3),16),g=v.mode==='corner'?pixels[1]:parseInt(hex.slice(3,5),16),b=v.mode==='corner'?pixels[2]:parseInt(hex.slice(5,7),16),tol=num(v,'threshold',1,180),t=tol*tol;
  const matches=(i:number)=>{const p=i*4;return pixels[p+3]===0||(pixels[p]-r)**2+(pixels[p+1]-g)**2+(pixels[p+2]-b)**2<=t};
  if(truth(v,'edgeOnly')){const count=w*h,seen=new Uint8Array(count),queue=new Int32Array(count);let head=0,tail=0;const add=(i:number)=>{if(i<0||i>=count||seen[i])return;seen[i]=1;if(matches(i)){pixels[i*4+3]=0;queue[tail++]=i}};for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}while(head<tail){const i=queue[head++];if(i%w)add(i-1);if(i%w!==w-1)add(i+1);add(i-w);add(i+w)}}else for(let i=0;i<w*h;i++)if(matches(i))pixels[i*4+3]=0;
  ctx.putImageData(data,0,0);
 }
 else if(id==='passport-photo'){type='image/jpeg';const dpi=num(v,'dpi',72,600),wm=num(v,'widthMm',15,100),hm=num(v,'heightMm',15,100);c=cover(image,Math.round(wm*dpi/25.4),Math.round(hm*dpi/25.4),v.background,num(v,'zoom',100,250)/100,num(v,'vertical',0,100)/100);q=.95}
 else if(id==='image-watermark'){type=mime(v);c=drawImage(image);const ctx=context(c),mark=required(v,'mark').slice(0,500);const padding=Math.max(8,Math.min(w,h)*.035);const size=Math.max(12,Math.min(w,h)*.055);ctx.font='600 '+size+'px system-ui, sans-serif';ctx.fillStyle=v.color||'#ffffff';ctx.globalAlpha=num(v,'opacity',5,100)/100;const pw=Math.min(ctx.measureText(mark).width,w-padding*2);const pos=v.position??'bottom-right';const x=pos==='center'?(w-pw)/2:pos.includes('right')?w-padding-pw:padding;const y=pos==='center'?h/2:pos.includes('top')?padding+size:h-padding;ctx.fillText(mark,x,y,w-padding*2);ctx.globalAlpha=1}
 else if(id==='grayscale'){type=mime(v);c=drawImage(image);const x=context(c),d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const y=.2126*d.data[i]+.7152*d.data[i+1]+.0722*d.data[i+2];d.data[i]=d.data[i+1]=d.data[i+2]=y}x.putImageData(d,0,0)}
 else throw new Error('Unknown image tool.');
 let blob=await toBlob(c,type,q);
 if(id==='passport-photo'){
  const dpi=num(v,'dpi',72,600,true),{default:piexif}=await import('piexifjs');
  const uri=await readAsDataURL(blob),tags=piexif.load(uri),ifd=tags['0th']??{};
  tags['0th']=ifd;ifd[piexif.ImageIFD.XResolution]=[dpi,1];ifd[piexif.ImageIFD.YResolution]=[dpi,1];ifd[piexif.ImageIFD.ResolutionUnit]=2;
  const encoded=piexif.insert(piexif.dump(tags),uri);
  blob=new Blob([Uint8Array.from(atob(encoded.split(',')[1]),ch=>ch.charCodeAt(0))],{type});
 }
 const summary=c.width+' × '+c.height+' px · '+formatBytes(blob.size)+(id==='image-compress'?' (original '+formatBytes(f.size)+')':'');return out(summary,[artifact(name+'-'+id+'.'+ext(type),blob)],undefined,id==='image-compress'&&blob.size>=f.size?'The original file is already smaller. Try reducing quality or dimensions.':undefined);
}

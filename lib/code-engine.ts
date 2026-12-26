import {canvas,fileOutput,num,out,required,toBlob,truth,type Output,type Values} from './engine-common';
export async function runCode(id:string,files:File[],v:Values):Promise<Output>{
 if(id==='scan'){
  if(!files.length)throw new Error('Choose a code image or start the camera scanner.');
  const {BrowserMultiFormatReader}=await import('@zxing/browser'),reader=new BrowserMultiFormatReader(),url=URL.createObjectURL(files[0]);
  try{const result=await reader.decodeFromImageUrl(url);return out('Code decoded successfully.',[],result.getText())}catch{throw new Error('No supported QR code or barcode could be detected. Try a sharper image with the full code visible.')}finally{URL.revokeObjectURL(url)}
 }
 if(id==='barcode'){
  const {default:JsBarcode}=await import('jsbarcode'),c=canvas(800,250),value=required(v,'content');if(value.length>120)throw new Error('Barcode value is too long.');try{JsBarcode(c,value,{format:v.format||'CODE128',height:num(v,'height',30,400),width:2,margin:16,displayValue:truth(v,'display')})}catch{throw new Error('The value is not valid for this barcode format. Check length and check digit.')}return fileOutput('barcode.png',await toBlob(c,'image/png'),'image/png','Barcode generated.');
 }
 let content:string;
 if(id==='vcard-qr'){const esc=(s:string)=>s.replaceAll('\\','\\\\').replaceAll('\r','').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,');const n=required(v,'name');content=['BEGIN:VCARD','VERSION:3.0','FN:'+esc(n),'N:'+esc(n)+';;;;',...(v.company?['ORG:'+esc(v.company)]:[]),...(v.phone?['TEL:'+esc(v.phone)]:[]),...(v.email?['EMAIL:'+esc(v.email)]:[]),...(v.website?['URL:'+esc(v.website)]:[]),'END:VCARD'].join('\r\n')}
 else content=required(v,'content');
 if(content.length>2500)throw new Error('QR content is too long. Use a shorter value.');
 const {default:QRCode}=await import('qrcode');const size=num(v,'size',128,2048,true),c=canvas(size,size);await QRCode.toCanvas(c,content,{width:size,margin:4,errorCorrectionLevel:(id==='vcard-qr'?'M':v.level||'M') as 'L'|'M'|'Q'|'H',color:{dark:v.foreground||'#111111',light:v.background||'#ffffff'}});
 return fileOutput(id==='vcard-qr'?'contact-qr.png':'qr-code.png',await toBlob(c,'image/png'),'image/png','QR code generated.','Test the generated code before printing or sharing.');
}

import {limitFiles,type Output,type Values,required} from './engine-common';
import {tools} from './tools';
import {extendedHandlers} from './extended/index.ts';
export async function runTool(id:string,files:File[],values:Values):Promise<Output>{
 const tool=tools.find(t=>t.id===id);if(!tool)throw new Error('Unknown tool.');limitFiles(files);
 if(tool.file&&!tool.file.optional&&!files.length)throw new Error('Choose the required file.');if(!tool.file?.multiple&&files.length>1)throw new Error('Only one file can be processed at a time.');
 for(const field of tool.fields){if(field.required&&field.kind!=='checkbox')required(values,field.key);if((values[field.key]||'').length>200000)throw new Error('Text input too long.')}
 if(extendedHandlers.has(id))return extendedHandlers.get(id)!(files,values);
 if(tool.category==='Image')return (await import('./image-engine')).runImage(id,files[0],values);
 if(tool.category==='PDF')return (await import('./pdf-engine')).runPDF(id,files,values);
 if(tool.category==='Office')return (await import('./office-engine')).runOffice(id,files,values);
 if(tool.category==='QR & Barcode')return (await import('./code-engine')).runCode(id,files,values);
 return (await import('./text-engine')).runText(id,files,values);
}

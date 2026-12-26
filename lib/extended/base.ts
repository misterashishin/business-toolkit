import type {Category,Field,Tool,FileSpec} from '../tools.ts';
import {textOutput,num,required,inputText,truth,safeCSVCell,type Output,type Values} from '../engine-common.ts';
export type Handler=(files:File[],values:Values)=>Output|Promise<Output>;
export type Entry={tool:Tool;run:Handler};
export const field=(key:string,label:string,initial='',placeholder='',req=true):Field=>({key,label,kind:'text',initial,placeholder,required:req});
export const area=(key='content',label='Text',placeholder='Paste your text here',req=true):Field=>({key,label,kind:'textarea',initial:'',placeholder,required:req});
export const number=(key:string,label:string,initial:string|number='',min=-1e12,max=1e12,step:number|'any'='any'):Field=>({key,label,kind:'number',initial:String(initial),min,max,step:step==='any'?undefined:step,required:true});
export const choice=(key:string,label:string,items:string[]|{value:string;label:string}[],initial?:string):Field=>({key,label,kind:'select',initial:initial??(typeof items[0]==='string'?items[0]:items[0].value),choices:items.map(v=>typeof v==='string'?{value:v,label:v}:v),required:true});
export const checkbox=(key:string,label:string,initial=false):Field=>({key,label,kind:'checkbox',initial:String(initial)});
export const color=(key:string,label:string,initial='#2563eb'):Field=>({key,label,kind:'color',initial});
export const textfile:FileSpec={accept:'.txt,.md,.csv,.json,.xml,.html,.log,.css,.js,.ts,text/*,application/json',label:'Choose text file (optional)',optional:true};
export const anyfile:FileSpec={accept:'*/*',label:'Choose file'};
export const imagefile:FileSpec={accept:'image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif',label:'Choose image'};
export const pdffile:FileSpec={accept:'application/pdf,.pdf',label:'Choose PDF'};
export function entry(id:string,name:string,category:Category,description:string,fields:Field[],run:Handler,options:{file?:FileSpec;detail?:string}={}):Entry{return {tool:{id,name,category,description,fields,...options},run}}
export const result=(id:string,text:string,summary='Result ready.',mime='text/plain;charset=utf-8',ext='txt')=>textOutput(id+'.'+ext,text,summary,mime);
export function textEntry(id:string,name:string,category:Category,description:string,fields:Field[],fn:(text:string,v:Values)=>string|Promise<string>,options:{file?:FileSpec;detail?:string;ext?:string;mime?:string}={}):Entry{
 const {ext,mime,...toolOptions}=options;
 return entry(id,name,category,description,[area('content','Input text','Paste text or select a file',!toolOptions.file),...fields],async(files,v)=>result(id,await fn(await inputText(files,v),v),'Text processed.',mime,ext),toolOptions)
}
export const n=(v:Values,k:string,min=-1e12,max=1e12,int=false)=>num(v,k,min,max,int);
export const req=required,yes=truth;
export const fmt=(value:number)=>{if(!Number.isFinite(value))throw new Error('Result is outside the supported numeric range.');return value!==0&&(Math.abs(value)<1e-8||Math.abs(value)>=1e15)?Number(value.toPrecision(12)).toExponential():new Intl.NumberFormat('en',{maximumSignificantDigits:12,useGrouping:false}).format(value)};
export const lines=(text:string)=>text.replace(/\r\n?/g,'\n').split('\n');
export const list=(text:string)=>text.trim().split(/[\s,;]+/).filter(Boolean);
export function numbers(text:string,max=10000){const a=list(text);if(!a.length||a.length>max)throw new Error('Enter between 1 and '+max+' numbers.');const ns=a.map(Number);if(ns.some(x=>!Number.isFinite(x)||Math.abs(x)>1e100))throw new Error('Enter valid finite numbers separated by spaces, commas or lines.');return ns}
export function kv(a:[string,number|string][]):string{return a.map(([k,v])=>k+': '+(typeof v==='number'?fmt(v):v)).join('\n')}
export const csv=(rows:(string|number)[][])=>rows.map(r=>r.map(x=>'"'+(typeof x==='number'?String(x):safeCSVCell(x)).replaceAll('"','""')+'"').join(',')).join('\r\n');
export const escapeHTML=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function json(text:string):unknown{try{return JSON.parse(text)}catch{throw new Error('Invalid JSON. Check the input syntax.')}}
export const hex=(b:ArrayBuffer|Uint8Array)=>Array.from(b instanceof Uint8Array?b:new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
export const dateField=(key:string,label:string):Field=>({key,label,kind:'text',initial:'',placeholder:'YYYY-MM-DD',required:true});
export function parseDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Use a date in YYYY-MM-DD format.');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw new Error('Invalid date.');return t}
export const DAY=86400000;
export const iso=(t:number)=>new Date(t).toISOString().slice(0,10);
export function randomInt(max:number){if(!Number.isInteger(max)||max<1||max>0x100000000)throw new Error('Random range is too large.');const bound=Math.floor(0x100000000/max)*max;const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=bound);return a[0]%max}

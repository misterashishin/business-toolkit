import {LIMITS,fileOutput,inputText,required,safeCSVCell,safeName,textOutput,type Output,type Values} from './engine-common';
import {extractPDFText,makeTablePDF,makeTextPDF} from './pdf-engine';
function checkRows(rows:string[][]){if(rows.length>LIMITS.rows||rows.some(r=>r.length>LIMITS.cols)||rows.reduce((n,r)=>n+r.length,0)>LIMITS.cells)throw new Error('Table exceeds 10,000 rows, 100 columns or 250,000 cells. Split the file.');return rows}
async function readCSV(f:File){const Papa=(await import('papaparse')).default;const parsed=Papa.parse<string[]>(await f.text(),{skipEmptyLines:false});if(parsed.errors.some(e=>e.type==='Quotes'))throw new Error('CSV contains invalid quotation marks.');const rows=parsed.data;if(rows.at(-1)?.length===1&&rows.at(-1)?.[0]==='')rows.pop();return checkRows(rows)}
async function writeCSV(rows:string[][]){const Papa=(await import('papaparse')).default;return Papa.unparse(rows.map(r=>r.map(safeCSVCell)))}
function asCell(v:unknown):string{if(v===null||v===undefined)return '';if(typeof v==='object')return JSON.stringify(v);return String(v)}
function headers(row:string[]){const result:string[]=[],used=new Set<string>();row.forEach((r,i)=>{const base=r.trim()||'Column '+(i+1);let k=base,n=2;while(used.has(k))k=base+' ('+n+++')';used.add(k);result.push(k)});return result}
function rowsToObjects(rows:string[][]){if(!rows.length)throw new Error('No rows found.');const n=Math.max(...rows.map(r=>r.length)),keys=headers(Array.from({length:n},(_,i)=>rows[0][i]||''));return rows.slice(1).map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]??''])))}
async function jsonRows(f:File){const data:unknown=JSON.parse(await f.text());if(!Array.isArray(data)||!data.length||data.some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw new Error('JSON must contain a non-empty array of objects.');if(data.length>LIMITS.rows-1)throw new Error('Too many JSON objects.');const keys=[...new Set(data.flatMap(r=>Object.keys(r)))];if(!keys.length||keys.length>LIMITS.cols)throw new Error('Too many columns or no object fields.');return checkRows([keys,...data.map(r=>keys.map(k=>asCell(Object.hasOwn(r,k)?r[k]:undefined)))])}
async function readExcel(f:File,sheetIndex:number){const {default:ExcelJS}=await import('exceljs');const wb=new ExcelJS.Workbook();await wb.xlsx.load(await f.arrayBuffer());const sheet=wb.worksheets[sheetIndex-1];if(!sheet)throw new Error('Workbook contains '+wb.worksheets.length+' worksheet(s).');if(sheet.rowCount>LIMITS.rows||sheet.columnCount>LIMITS.cols||sheet.rowCount*sheet.columnCount>LIMITS.cells)throw new Error('Worksheet exceeds the supported dimensions.');const rows:string[][]=[];for(let r=1;r<=sheet.rowCount;r++){const row=sheet.getRow(r),cells:string[]=[];for(let c=1;c<=sheet.columnCount;c++){const cell=row.getCell(c);cells.push(String(cell.text??''))}rows.push(cells)}return checkRows(rows)}
async function writeExcel(rows:string[][]){const {default:ExcelJS}=await import('exceljs');const wb=new ExcelJS.Workbook(),sheet=wb.addWorksheet('Data');for(const row of rows)sheet.addRow(row.map(String));return new Uint8Array(await wb.xlsx.writeBuffer())}
async function readWord(f:File){const mammoth=await import('mammoth');const result=await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});if(!result.value.trim())throw new Error('No text found in the DOCX document.');if(result.value.length>LIMITS.text)throw new Error('Extracted text too long. Split the document first.');return result.value}
async function writeWord(content:string,title=''){const {Document,Packer,Paragraph,HeadingLevel,TextRun}=await import('docx');const lines=content.replace(/\r\n?/g,'\n').split('\n');if(lines.length>10000)throw new Error('Text has too many lines.');const paragraphs=[...(title?[new Paragraph({text:title,heading:HeadingLevel.TITLE})]:[]),...lines.map(s=>new Paragraph({children:[new TextRun(s)]}))];return Packer.toBlob(new Document({sections:[{children:paragraphs}]}))}
const xlsxMime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',docxMime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export async function runOffice(id:string,files:File[],v:Values):Promise<Output>{
 const f=files[0],name=f?safeName(f.name):'document';
 if(id==='text-docx')return fileOutput(name+'.docx',await writeWord(await inputText(files,v),v.title),docxMime,'Editable Word document created.');
 if(id==='docx-text')return textOutput(name+'.txt',await readWord(f),'DOCX text extracted.');
 if(id==='docx-pdf')return fileOutput(name+'.pdf',await makeTextPDF(await readWord(f),'',v),'application/pdf','Word text converted to printable A4 PDF.','Text layout only; original document styling, images and tables are not preserved.');
 if(id==='pdf-docx')return fileOutput(name+'.docx',await writeWord(await extractPDFText(f)),docxMime,'Editable Word document created from selectable text.','Original PDF layout is not preserved. No OCR.');
 let rows:string[][];
 if(id.startsWith('xlsx-')){const n=Number(v.sheet);if(!Number.isInteger(n)||n<1||n>100)throw new Error('Invalid sheet number.');rows=await readExcel(f,n)}
 else if(id.startsWith('json-'))rows=await jsonRows(f);
 else rows=await readCSV(f);
 if(!rows.length)throw new Error('Table is empty.');
 if(id==='csv-clean'){const seen=new Set<string>();const clean=rows.map(r=>r.map(x=>v.trim==='true'?x.trim():x)).filter((r,i)=>{if(v.empty==='true'&&r.every(s=>!s.trim()))return false;if(i===0||v.dedupe!=='true')return true;const key=JSON.stringify(r);if(seen.has(key))return false;seen.add(key);return true});return textOutput(name+'-clean.csv',await writeCSV(clean),rows.length+' input rows → '+clean.length+' output rows.','text/csv;charset=utf-8')}
 if(id.endsWith('-csv'))return textOutput(name+'.csv',await writeCSV(rows),rows.length+' rows exported to CSV.','text/csv;charset=utf-8');
 if(id.endsWith('-json'))return textOutput(name+'.json',JSON.stringify(rowsToObjects(rows),null,2),'Table converted to JSON objects.','application/json');
 if(id.endsWith('-xlsx'))return fileOutput(name+'.xlsx',await writeExcel(rows),xlsxMime,rows.length+' rows exported to XLSX.');
 if(id.endsWith('-pdf'))return fileOutput(name+'.pdf',await makeTablePDF(rows,v),'application/pdf','Printable table PDF created.','Values only; original spreadsheet formulas, styles and charts are not preserved.');
 throw new Error('Unknown office conversion.');
}

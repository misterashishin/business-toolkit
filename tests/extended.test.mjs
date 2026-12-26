import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tools,categories} from '../lib/tools.ts';
import {extendedEntries,extendedHandlers} from '../lib/extended/index.ts';
import {valuesFor} from './tool-fixtures.mjs';
const browserOnly=new Set(['regex-test','xml-validate','xml-format','invoice-creator','quotation-creator','purchase-order','receipt-creator','packing-slip','print-text','label-sheet','notebook-paper']);
test('catalogue has unique IDs, at least 200 tools and a handler for each new utility',()=>{
 assert.ok(tools.length>=200);assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);
 assert.equal(extendedEntries.length,extendedHandlers.size);
 for(const t of tools){assert.ok(categories.includes(t.category));assert.equal(new Set(t.fields.map(f=>f.key)).size,t.fields.length)}
});
for(const e of extendedEntries.filter(e=>!e.tool.file||e.tool.file.optional)){
 if(browserOnly.has(e.tool.id))continue;
 test('real result: '+e.tool.id,async()=>{
  const v=valuesFor(e.tool);const output=await e.run([],v);
  assert.ok(output.summary);
  assert.ok(output.text?.length||output.artifacts.some(a=>a.blob.size>0));
 });
}
const byId=id=>extendedHandlers.get(id);
const txt=async(id,v)=>(await byId(id)([],v)).text;
test('numeric, JSON and encoding results have expected values',async()=>{
 assert.equal(await txt('fraction-simplify',{a:'6',b:'8'}),'Simplified fraction: 3/4');
 assert.match(await txt('quadratic-equation',{a:'1',b:'-3',c:'2'}),/Root 1: 2\nRoot 2: 1/);
 assert.equal(await txt('hex-codec',{content:'hello',mode:'encode'}),'68656c6c6f');
 assert.match(await txt('date-difference',{start:'2026-01-01',end:'2026-01-08',inclusive:'false'}),/Days: 7/);
 assert.equal(await txt('json-sort',{content:'{"b":2,"a":1}'}),'{\n  "a": 1,\n  "b": 2\n}');
 assert.match(await txt('length-converter',{amount:'1',from:'meter',to:'centimeter'}),/100 centimeter/);
 assert.match(await txt('contrast-check',{fg:'#000000',bg:'#ffffff'}),/21.00:1/);
});

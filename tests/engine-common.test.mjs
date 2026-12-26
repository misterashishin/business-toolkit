import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parsePages,safeCSVCell,safeName,num,mmToPt,limitFiles,LIMITS,textOutput} from '../lib/engine-common.ts';

test('PDF page lists preserve chosen order and reject duplicate or invalid pages',()=>{
  assert.deepEqual(parsePages('3, 1-2',3),[2,0,1]);
  assert.deepEqual(parsePages('',3,true),[0,1,2]);
  for(const input of ['0','1-3,2','3-1','4','1.5'])assert.throws(()=>parsePages(input,3));
});
test('CSV exports neutralize formula-looking strings',()=>{
  for(const value of ['=1+2',' +CMD','-1','@SUM(A1)','\t=2'])assert.equal(safeCSVCell(value),"'"+value);
  assert.equal(safeCSVCell('business name'),'business name');
});
test('input validation rejects missing, fractional integer, out-of-range and oversized files',()=>{
  assert.equal(num({n:'10'},'n',1,20,true),10);
  for(const n of ['','2.5','Infinity','21'])assert.throws(()=>num({n},'n',1,20,true));
  assert.throws(()=>limitFiles([{size:LIMITS.fileBytes+1,name:'oversized'}]));
});
test('downloadable output preserves text and safe file names',async()=>{
  const output=textOutput('result.txt','Hello, world!');
  assert.equal(await output.artifacts[0].blob.text(),'Hello, world!');
  assert.equal(safeName('../company! list.csv'),'company-list');
  assert.ok(Math.abs(mmToPt(25.4)-72)<1e-9);
});

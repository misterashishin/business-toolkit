import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate,calculators} from '../lib/calculations.ts';
const first=(id,values)=>calculate(id,values)[0].value;
test('margin and markup handle profit and negative profit',()=>{assert.equal(first('margin',{price:200,cost:100}),100);assert.equal(calculate('margin',{price:200,cost:100})[1].value,50);assert.equal(first('margin',{price:10,cost:15}),-5);assert.throws(()=>calculate('margin',{price:0,cost:10}))});
test('target pricing and break even units',()=>{assert.equal(first('pricing',{cost:120,margin:40}),200);assert.equal(first('breakeven',{fixed:101,price:20,variable:10}),11);assert.throws(()=>calculate('breakeven',{fixed:100,price:10,variable:10}))});
test('discount and tax totals',()=>{assert.equal(first('discount',{price:500,discount:20}),400);assert.equal(first('tax',{base:100,rate:18}),118);assert.ok(Math.abs(first('taxinclusive',{total:118,rate:18})-100)<1e-9);assert.throws(()=>calculate('discount',{price:50,discount:101}))});
test('work estimate and return on cost',()=>{assert.equal(first('invoiceestimate',{hours:3,rate:150,additional:50}),500);assert.equal(calculate('roi',{revenue:200,cost:100})[1].value,100);assert.throws(()=>calculate('roi',{revenue:100,cost:0}))});
test('all eight calculators reject incomplete input',()=>{assert.equal(calculators.length,8);for(const c of calculators)assert.throws(()=>calculate(c.id,{}))});

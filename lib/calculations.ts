// Stateless business arithmetic. Currency values are returned in the same unit as inputs.
export const calculators=[
 {id:'margin',name:'Profit margin',description:'Measure profit, margin and markup from a selling price and cost.',inputs:[{key:'price',label:'Selling price',min:0},{key:'cost',label:'Total cost',min:0}]},
 {id:'pricing',name:'Target margin pricing',description:'Work out the selling price required to achieve a target gross margin.',inputs:[{key:'cost',label:'Unit cost',min:0},{key:'margin',label:'Target margin (%)',min:0,max:99.99}]},
 {id:'breakeven',name:'Break-even point',description:'Find how many units must be sold to cover fixed costs.',inputs:[{key:'fixed',label:'Fixed costs',min:0},{key:'price',label:'Unit selling price',min:0},{key:'variable',label:'Variable cost per unit',min:0}]},
 {id:'discount',name:'Discount calculator',description:'Calculate final price and savings.',inputs:[{key:'price',label:'Original price',min:0},{key:'discount',label:'Discount (%)',min:0,max:100}]},
 {id:'tax',name:'Tax / VAT calculator',description:'Apply a user-supplied rate to a pre-tax amount; not a jurisdiction-specific tax engine.',inputs:[{key:'base',label:'Pre-tax amount',min:0},{key:'rate',label:'Tax rate (%)',min:0,max:1000}]},
 {id:'taxinclusive',name:'Tax-inclusive price',description:'Separate the net amount and tax from an inclusive price.',inputs:[{key:'total',label:'Tax-inclusive amount',min:0},{key:'rate',label:'Tax rate (%)',min:0,max:1000}]},
 {id:'invoiceestimate',name:'Work estimate',description:'Estimate a service fee from billable hours and hourly rate.',inputs:[{key:'hours',label:'Billable hours',min:0},{key:'rate',label:'Hourly rate',min:0},{key:'additional',label:'Other charges',min:0}]},
 {id:'roi',name:'Return on cost',description:'Compare a business activity’s revenue against its cost.',inputs:[{key:'revenue',label:'Revenue',min:0},{key:'cost',label:'Cost',min:0}]}
] as const;
export type CalculatorId=typeof calculators[number]['id'];
type Result={label:string;value:number;unit:'money'|'percent'|'number'};
const result=(label:string,value:number,unit:Result['unit']='money'):Result=>({label,value,unit});
export function calculate(id:CalculatorId,values:Record<string,number>):Result[]{
 const tool=calculators.find(c=>c.id===id);
 if(!tool)throw new Error('Unknown calculator.');
 for(const input of tool.inputs){const v=values[input.key];if(!Number.isFinite(v)||v<input.min||v>1e10||('max' in input&&v>input.max))throw new Error('Enter valid values in every field.');}
 const v=values;
 switch(id){
 case 'margin':if(v.price<=0)throw new Error('Selling price must be greater than zero.');return [result('Gross profit',v.price-v.cost),result('Gross margin',(v.price-v.cost)/v.price*100,'percent'),...(v.cost>0?[result('Markup',(v.price-v.cost)/v.cost*100,'percent')]:[])];
 case 'pricing':return [result('Suggested selling price',v.cost/(1-v.margin/100)),result('Gross profit',v.cost/(1-v.margin/100)-v.cost)];
 case 'breakeven':if(v.price<=v.variable)throw new Error('Selling price must exceed variable cost.');{const units=Math.ceil(v.fixed/(v.price-v.variable));return [result('Break-even units',units,'number'),result('Revenue at break-even',units*v.price),result('Contribution per unit',v.price-v.variable)]}
 case 'discount':return [result('Final price',v.price*(1-v.discount/100)),result('Savings',v.price*v.discount/100)];
 case 'tax':return [result('Total including tax',v.base*(1+v.rate/100)),result('Tax amount',v.base*v.rate/100)];
 case 'taxinclusive':{const net=v.total/(1+v.rate/100);return [result('Net amount',net),result('Tax amount',v.total-net)]}
 case 'invoiceestimate':return [result('Estimated total',v.hours*v.rate+v.additional),result('Labour charges',v.hours*v.rate)];
 case 'roi':if(v.cost<=0)throw new Error('Cost must be greater than zero.');return [result('Net return',v.revenue-v.cost),result('Return on cost',(v.revenue-v.cost)/v.cost*100,'percent')];
 }
}

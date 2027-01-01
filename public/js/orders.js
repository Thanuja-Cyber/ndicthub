'use strict';
function shuffled(input){
  const a=[...input];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function permutations(a){
  return a.length ? a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(t=>[x,...t])) : [[]];
}
const allOrders={2:permutations([0,1]),4:permutations([0,1,2,3])};
const orderMemory=new Map();
function orderedQuestion(q){
  const choices=allOrders[q.options.length];
  const key='nd-orders-'+q.id+'-'+choices.length;
  let state=orderMemory.get(key)||readLocal(key,{});
  if(!Array.isArray(state.left)||!state.left.length||!state.left.every(n=>Number.isInteger(n)&&choices[n])){
    const left=shuffled(choices.map((_,i)=>i));
    if(left[left.length-1]===state.last)[left[0],left[left.length-1]]=[left[left.length-1],left[0]];
    state={left};
  }
  state.last=state.left.pop();
  orderMemory.set(key,state);
  try{ localStorage.setItem(key,JSON.stringify(state)) }catch{}
  const order=choices[state.last];
  return {...q,order,options:order.map(i=>q.options[i]),answer:order.indexOf(q.answer)};
}
function pickQuestions(topic,type,count){
  const tags={numbers:/number|binary|සංඛ්‍යා/i,logic:/logic|තර්ක/i,programming:/program|python|pascal|ක්‍රමලේඛ/i,hardware:/hardware|network|operating system|^OS$|දෘඩාංග|ජාල/i};
  const pool=bank.questions.filter(q=>(q.grade==='Both'||q.grade===store.studentGrade)
    &&(type==='mixed'||q.type===type)
    &&(topic==='all'||(topic==='teacher'?q.source==='teacher':tags[topic]?.test(q.topic))));
  // Mix topics without letting the 81 binary conversions dominate the Daily 5.
  const groups=new Map();
  for(const q of shuffled(pool)){
    const key=q.topic+'-'+q.type;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(q);
  }
  const result=[];
  while(result.length<count&&groups.size){
    for(const [key,rows] of shuffled(groups)){
      result.push(rows.pop());
      if(!rows.length)groups.delete(key);
      if(result.length===count)break;
    }
  }
  return result;
}

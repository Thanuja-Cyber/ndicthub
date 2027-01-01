const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const bank = require('../public/data/questions.json');
const mem = new Map();
const env = vm.createContext({
  localStorage: {setItem:(key,value)=>mem.set(key,value)},
  readLocal:(key,initial)=>mem.has(key)?JSON.parse(mem.get(key)):initial,
  bank, store:{studentGrade:'Grade 11'}
});
vm.runInContext(fs.readFileSync('public/js/orders.js','utf8'),env);
assert.equal(bank.questions.length,138);
assert.equal(new Set(bank.questions.map(q=>q.id)).size,138);
for(const q of bank.questions){
  const correct=q.options[q.answer];
  const size=q.type==='mcq'?24:2;
  assert.equal(new Set(q.options).size, q.type==='mcq'?4:2);
  assert.ok(correct);
  const seen=new Set();
  const original=JSON.stringify(q);
  let last;
  for(let i=0;i<size;i++){
    const x=env.orderedQuestion(q);
    assert.equal(x.options[x.answer],correct);
    last=x.order.join('');
    seen.add(last);
  }
  assert.equal(seen.size,size);
  assert.notEqual(env.orderedQuestion(q).order.join(''),last);
  assert.equal(original,JSON.stringify(q));
}
for(const topic of ['all','numbers','logic','hardware','programming','teacher']){
  const selected=env.pickQuestions(topic,'mcq',20);
  assert.ok(selected.length);
  assert.ok(selected.every(q=>q.type==='mcq'));
  assert.equal(new Set(selected.map(q=>q.id)).size,selected.length);
}
const prefs=fs.readFileSync('public/js/preferences.js','utf8');
vm.runInContext(prefs.slice(prefs.indexOf('function seasonAt'),prefs.indexOf('function paintSeason')),env);
for(const [date,name] of [['2026-12-14T18:30Z','christmas'],['2026-12-26T18:30Z','year'],['2027-01-07T18:30Z',undefined],['2027-04-14T00:00Z','avurudu'],['2027-04-17T00:00Z',undefined]]){
  assert.equal(env.seasonAt(new Date(date))[0],name);
}
assert.equal(env.seasonAt(new Date('2026-12-31T14:00Z'))[3],2027);
console.log('138 questions, every option order, grading, filters and Colombo seasonal dates passed.');


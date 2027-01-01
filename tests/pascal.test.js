const assert = require("node:assert/strict");
const {runPascal: run} = require("../public/js/pascal-engine.js");
function wrap(body, vars="") {
  return "program Example(input,output); uses Crt; " + vars + " begin " + body + " end.";
}
const opts = {};
assert.equal(run(wrap("Write('Old'); ClrScr; TextColor(Yellow); WriteLn('It''s OK'); ReadKey;"), [], opts), "It's OK");
assert.deepEqual(opts.colors, [14]);
assert.equal(run(wrap("WriteLn(2.5:6:2); WriteLn(-7 div 3); WriteLn(odd(3)); ReadLn;")), "  2.50\n-2\nTRUE");
assert.equal(run(wrap("Inc(n); Inc(n,4); Dec(n,2); WriteLn(n)", "var n:Integer;")), "3");
assert.equal(run(wrap("AddOne(n); WriteLn(n)", "var n:Integer; procedure AddOne(var x: Integer); begin inc(x); end;")), "1");
assert.equal(run(wrap("ReadLn(a[2]); WriteLn(a[2]+1);","var a:array[1..4] of integer;"),["9"]), "9\n10");
assert.equal(run(wrap("c := ReadKey; case UpCase(c) of 'Y','T': WriteLn('yes'); else WriteLn('no'); end;", "var c:Char;"),["y"]), "yes");
assert.equal(run(wrap("for i := 3 downto 1 do case i of 2..3: write(i); else write('x'); end;", "var i:integer;")), "32x");
assert.equal(run(wrap("while n<8 do begin Inc(n); if n=3 then break; end; WriteLn(n)", "var n:integer;")), "3");
assert.equal(run(wrap("repeat inc(n); if n=2 then continue; Write(n); until n=3;", "var n:integer;")), "13");
assert.equal(run(wrap("ReadLn(n); WriteLn(n)", "var n:real;"), [], {checkOnly:true}), "");
assert.throws(() => run(wrap("ReadLn(n);", "var n:real;")), e=>e.__needInput && e.prompt === "Enter n:");
assert.throws(() => run(wrap("ReadLn(n);", "var n:Integer;"), ["hello"]), /whole number/);
assert.throws(() => run(wrap("a[2] := 3;", "var a:array[1..1] of real;")), /bounds/);
assert.throws(() => run(wrap("while true do begin end;")), /step limit/);
assert.throws(() => run(wrap("if false then begin writeln(4)\nwriteln(9); end;")), /Line 2: Expected ';'/);
assert.throws(() => run(wrap("WriteLn('bad);")), /Unclosed string/);
assert.throws(() => run("uses other; begin end."), /Crt/);
assert.throws(() => run("begin writeln('OK'); end. test"),/end of file/);
assert.throws(() => run(wrap("writeln(1 mod 0);")), /Division by zero/);
console.log("Charm Pascal: 20 practice, input, formatting, control flow and diagnostic checks passed.");

const fs = require("node:fs");
const path = require("node:path");
const {evaluate} = require("../public/js/pascal-engine.js");

// Run all distributed files, including the nine original Android lab examples.
const cases = {
  AddNumbers: [[15,25], "First number: 15\nSecond number: 25\nTotal = 40"],
  HelloND: [[], "Welcome to ND ICT HUB\nCharm Pascal Practical Lab"],
  Sum: [[], "Total = 40"],
  GradeChecker: [[76],"Enter marks (0-100):\n76\nGrade: A (Distinction)"],
  SumNumbers: [[],"i = 1 | total = 1\ni = 2 | total = 3\ni = 3 | total = 6\ni = 4 | total = 10\ni = 5 | total = 15\nFinal Sum = 15"],
  EvenNumbers: [[],"2 4 6 8 10 "],
  Countdown: [[], "5 4 3 2 1 Go!"],
  Exam: [[74],"Marks (0-100): 74\nB"],
  Average: [[73,84,95],"Mark 1: 73\nMark 2: 84\nMark 3: 95\nMean = 84.00"],
  AreaCalc: [[], "Width = 8, Height = 5\nArea = 40"],
  Maths: [[], "7 x 7 = 49"],
  MyProgram: [[], "Hello!"]
};
const samples = path.resolve(__dirname,"../examples/pascal");
const js = fs.readFileSync(path.resolve(__dirname,"../public/js/pascal-examples.js"),"utf8");
const bundled = JSON.parse(js.slice(js.indexOf("["),js.lastIndexOf("]")+1));
assert.equal(bundled.length,Object.keys(cases).length);
for (const item of bundled) {
  const sample = fs.readFileSync(path.join(samples,item.name),"utf8");
  const [inputs,output] = cases[path.basename(item.name,".pas")];
  assert.equal(item.code,sample.replace(/\r\n/g,"\n").trimEnd());
  assert.equal(evaluate({code:sample,checkOnly:true}).checked,true,item.name);
  for(let i=0;i<inputs.length;i++) {
    const partial=evaluate({code:sample,inputs:inputs.slice(0,i)});
    assert.ok(partial.prompt && output.startsWith(partial.text),item.name);
  }
  assert.equal(run(sample,inputs),output,item.name);
}
console.log("All 12 bundled .pas files passed with the expected output.");

const two = wrap("Write('Values: '); ReadLn(a,b); WriteLn(a+b);","var a,b:integer;");
assert.equal(run(two,["17 23"]),"Values: 17 23\n40");
assert.equal(run(two,["17","23"]),"Values: 17\n23\n40");
assert.equal(evaluate({code:two,inputs:[]}).text,"Values: ");
assert.equal(evaluate({code:two,inputs:["17"]}).prompt,"Enter b:");
assert.match(evaluate({code:two,inputs:["x"]}).error,/whole number/);
assert.equal(run("a:=5; b:=6; writeln('Total = ',a+b);"),"Total = 11");
assert.equal(run("WriTeLn('ආයුබෝවන්!');"),"ආයුබෝවන්!");
assert.equal(run(wrap("for ch:='A' to 'C' do write(ch);","var ch:char;")),"ABC");
assert.equal(run(wrap("s:='book'; s[1]:='l'; writeln(copy(s,1,2),pos('k',s));","var s:string[10];")),"lo4");
assert.equal(run("Uses Crt, Math, SysUtils; begin Writeln(Power(2,3), ' ',sqrt(9):0:1, ' ',Trim(' hi ')); end."),"8 3.0 hi");
assert.equal(run(wrap("a[1,2]:=7; a[2][2]:=8; writeln(a[1][2] + a[2,2]);","const N=2; type T=array[1..N,1..N] of integer; var a:T;")),"15");
assert.equal(run(wrap("SetIt(a); PrintIt(a); Write(a[0]);","type Numbers=array[0..2] of integer; var a:Numbers; procedure SetIt(var x:Numbers);begin x[0]:=4;end; procedure PrintIt(x:Numbers); begin x[0]:=9;write(x[0],':',length(x),':');end;")),"9:3:4");
assert.equal(run(wrap("writeln(0.5e2:5:1, ' ', 3 div 2, 7 mod 4)"))," 50.0 13");
assert.equal(run(wrap("writeln(Fact(6))","function Fact(n:integer):longint; begin if n=0 then Fact:=1 else Fact:=n*Fact(n-1);end;")),"720");
assert.equal(run(wrap("writeln('left'#13#10'right');")),"left\nright");
assert.equal(run(wrap("writeln('a'); gotoxy(4,2); write('hello'); gotoxy(5,2); write('i'); clreol;")),"a\n   hi");
assert.equal(run(wrap("if (x<>0) and (100/x>1) then write(0) else write(1);","var x:integer;")),"1");
assert.equal(run(wrap("ReadLn(s);write(s);","var s:string;"),["Ada Lovelace"]),"Ada Lovelace\nAda Lovelace");
const colorTest = evaluate({code:wrap("TextBackground(Blue);TextColor(White);Writeln('A');NormVideo;Writeln('B')")});
assert.deepEqual(colorTest.backgrounds,[1,-1]);
assert.deepEqual(colorTest.colors,[15,-1]);
const randomJob={code:wrap("write(Random(1000),':');ReadLn(n);Write(n);","var n:Integer;"),seed:78};
assert.equal(evaluate({...randomJob,inputs:[82]}).text, evaluate(randomJob).text+"82\n82");
assert.throws(()=>run(wrap("write(x);")),/Undeclared identifier/);
assert.throws(()=>run(wrap("n:=3;","const n=2;")),/writable/);
assert.throws(()=>run(wrap("writeln(1:5000000);")),/limit/);
assert.throws(()=>run(wrap("writeln('x');","var a:array[1..1000,1..1000] of real;")),/limit/);
assert.throws(()=>run(wrap("TextColor(Blue); GotoXY(10000000,4);")),/coordinates/);
assert.throws(()=>run(wrap("writeln(a[0,5]);","var a:array[0..1,1..3] of integer;")),/bounds/);
assert.throws(()=>run("program X;\nbegin\nwriteln(42);\nend"),/Line 4/);
assert.throws(()=>run("program X;\nbegin\nwriteln(42);\nend. extra"),/end of file/);
console.log("Additional Pascal input, array, Crt, string, math, snippets and error checks passed.");

/* ND ICT HUB • Pascal classroom interpreter.
 * Adapted from the Pascal engine in ND ICT HUB Android 1.3.0.
 * The browser worker only runs this fixed interpreter, never student JS.
 */
(function installPascal(root) {
  'use strict';
  var MAX_STEPS = 45000;
  var MAX_CHARS = 262144;
  var MAX_ITEMS = 65536;

  // Check allocations before building large collections or display strings.
  function checkSize(size, max) {
    if (!isFinite(size) || size > max) {
      throw new Error("Workspace limit reached. Use a smaller value or print less output.");
    }
  }

  function bounded(value) {
    if (typeof value === "string") checkSize(value.length, MAX_CHARS);
    return value;
  }

  // The terminal has a 1-based Crt cursor. Limit total screen storage, including
  // blank space added by GotoXY. A line keeps its most recent text attributes.
  function makeScreen() {
    var lines = [], colors = [], backgrounds = [], row = 0, col = 0, size = 0;
    var fg = -1, bg = -1;
    function current() {
      checkSize(size + Math.max(0, row+1-lines.length), MAX_CHARS);
      while (lines.length <= row) {
        lines.push(""); colors.push(fg); backgrounds.push(bg); size++;
      }
    }
    function newline() { current(); row++; col=0; }
    function put(s) {
      if (!s.length) return;
      current();
      var old = lines[row], end = col + s.length;
      size += Math.max(0,end-old.length);
      checkSize(size,MAX_CHARS);
      lines[row] = old.slice(0,col).padEnd(col," ") + s + old.slice(end);
      colors[row] = fg; backgrounds[row] = bg; col = end;
    }
    function write(s) {
      if (!/[\r\n]/.test(s)) return put(s);
      var parts = s.split(/\r\n?|\n/);
      for (var i=0;i<parts.length;i++) {
        if (i) newline();
        put(parts[i]);
      }
    }
    return {
      write:write, newline:newline,
      clear:function () { lines=[]; colors=[]; backgrounds=[]; row=col=size=0; },
      move:function (x,y) {
        if (!Number.isInteger(x) || !Number.isInteger(y) || x<1 || y<1 || x>4096 || y>4096)
          throw new Error("GotoXY requires coordinates from 1 to 4096.");
        col=x-1; row=y-1;
      },
      whereX:function () {return col+1;}, whereY:function () {return row+1;},
      clearLine:function () {
        if (row>=lines.length || col>=lines[row].length) return;
        size -= lines[row].length-col;
        lines[row] = lines[row].slice(0,col);
      },
      foreground:function (v) {fg = (v|0) & 15;},
      background:function (v) {bg = (v|0) & 15;},
      normal:function () {fg=bg=-1;},
      snapshot:function (opts, waiting) {
        opts.colors=colors;
        opts.backgrounds=backgrounds;
        var text = lines.join("\n");
        return waiting && row >= lines.length && lines.length ? text+"\n" : text;
      }
    };
  }

  /* Pascal practice for the Charm-style editor. Compile into small interpreter
     functions, never JavaScript generated from the student's source. Even the
     unused branch of a conditional is checked before requesting any input. */
  function runPascal(code, inputs, options) {
    options = options || {};
    var seed = options.seed == null ? (Math.random() * 4294967296) >>> 0 : options.seed >>> 0;
    var src = String(code).replace(/\r\n?/g, "\n");
    checkSize(src.length, MAX_CHARS);
    var tokens = [], offset = 0, line = 1, pos = 0, steps = 0, cells = 0;
    var screen = makeScreen(), answers = inputs || [], answer = 0;
    var routines = Object.create(null), builtins = Object.create(null);
    var globals = Object.create(null), depth = 0;
    var aliases = Object.create(null);
    var types = "integer longint shortint smallint int64 byte word cardinal real single double extended string char boolean";
    var integers = "integer longint shortint smallint int64 byte word cardinal";
    function oneOf(s, words) { return (" " + words + " ").indexOf(" " + s + " ") >= 0; }
    function fail(n, msg) {
      var e = new Error("Line " + n + ": " + msg);
      e.line = n;
      throw e;
    }
    function tick(n) { if (++steps > MAX_STEPS) fail(n, "Maximum step limit exceeded. Check your loop."); }
    function add(s, value, kind) {
      tokens.push({ word: s, value: value, kind: kind, line: line });
      checkSize(tokens.length, MAX_ITEMS);
    }
    while (offset < src.length) {
      var c = src.charAt(offset), pair = src.substr(offset, 2), start = offset;
      if (/\s/.test(c)) { if (c === "\n") line++; offset++; continue; }
      if (pair === "//") { while (offset < src.length && src.charAt(offset) !== "\n") offset++; continue; }
      if (c === "{" || pair === "(*") {
        var close = c === "{" ? "}" : "*)", end = src.indexOf(close, offset + close.length);
        if (end < 0) fail(line, "Unclosed comment.");
        line += (src.slice(offset, end).match(/\n/g) || []).length;
        offset = end + close.length;
        continue;
      }
      if (c === "'") {
        var text = "";
        offset++;
        while (true) {
          if (offset >= src.length || src.charAt(offset) === "\n") fail(line, "Unclosed string.");
          var ch = src.charAt(offset++);
          if (ch === "'") {
            if (src.charAt(offset) !== "'") break;
            offset++;
          }
          text += ch;
        }
        add("#value", text, "literal");
      } else if (c === "#" && /[0-9]/.test(src.charAt(offset+1))) {
        offset++;
        while (/[0-9]/.test(src.charAt(offset))) offset++;
        var charCode = Number(src.slice(start+1,offset));
        if (charCode>65535) fail(line,"Invalid character code.");
        add("#value",String.fromCharCode(charCode),"literal");
      } else if (/[0-9]/.test(c)) {
        while (/[0-9]/.test(src.charAt(offset))) offset++;
        if (src.charAt(offset) === "." && /[0-9]/.test(src.charAt(offset+1))) {
          offset++;
          while (/[0-9]/.test(src.charAt(offset))) offset++;
        }
        if (/[eE]/.test(src.charAt(offset))) {
          offset++;
          if (/[+-]/.test(src.charAt(offset))) offset++;
          if (!/[0-9]/.test(src.charAt(offset))) fail(line,"Expected an exponent.");
          while (/[0-9]/.test(src.charAt(offset))) offset++;
        }
        var number = Number(src.slice(start, offset));
        if (!Number.isFinite(number)) fail(line,"Number is too large.");
        add("#value", number, "literal");
      } else if (/[a-z_]/i.test(c)) {
        while (/[a-z0-9_]/i.test(src.charAt(offset))) offset++;
        var name = src.slice(start, offset);
        add(name.toLowerCase(), name, "id");
      } else {
        if (/^(:=|<>|<=|>=|\.\.)$/.test(pair)) c = pair;
        else if ("+-*/=<>;:,.()[]".indexOf(c) < 0) fail(line, "Unexpected character " + c);
        add(c, c, "op"); offset += c.length;
      }
    }
    add("#end", "end of file", "eof");
    function tok() { return tokens[pos]; }
    function at(s) { return tok().word === s; }
    function match(s) { if (!at(s)) return false; pos++; return true; }
    function expected(s) { fail(tok().line, "Expected " + s + ", found " + tok().value + "."); }
    function expect(s) { if (!match(s)) expected("'" + s + "'"); }
    function id() {
      if (tok().kind !== "id" || oneOf(tok().word, "begin end until if else then do of var const procedure function uses")) expected("an identifier");
      return tokens[pos++];
    }
    function value(v) { return function () { return v; }; }
    function plainType() {
      var t = id();
      if (aliases[t.word] && !aliases[t.word].bounds.length) return aliases[t.word].type;
      if (!oneOf(t.word, types)) fail(t.line, "Unsupported type " + t.value + ".");
      if (t.word === "string" && match("[")) { expr(); expect("]"); }
      return t.word;
    }
    function initial(t) { return t === "boolean" ? false : oneOf(t,"char string") ? "" : 0; }
    function cell(type, val, fixed) { return { type: type, v: val, fixed: !!fixed }; }
    function writeCell(ref, v, n) {
      if (ref.fixed || ref.array) fail(n, "Expected a writable variable or an array element.");
      if (oneOf(ref.type, integers) && (typeof v !== "number" || v !== Math.floor(v))) fail(n, "Integer expected.");
      if (oneOf(ref.type,"single real double extended") && typeof v !== "number") fail(n, "Number expected.");
      if (ref.type === "boolean" && typeof v !== "boolean") fail(n, "Boolean expected.");
      if (oneOf(ref.type,"string char") && typeof v !== "string") fail(n, "Text expected.");
      if (typeof v === "number" && !isFinite(v)) fail(n, "Invalid numeric value.");
      if (ref.type === "char" && String(v).length !== 1) fail(n, "A char needs one character.");
      ref.v = bounded(v);
    }
    function reference(t) {
      var indices = [];
      while (match("[")) {
        do { indices.push(expr()); } while (match(","));
        expect("]");
      }
      function ref(env) {
        var r = env[t.word];
        if (!r) fail(t.line, "Undeclared identifier '" + t.value + "'.");
        for (var i=0; i<indices.length; i++) {
          var k = indices[i](env);
          if (r.array) {
            if (typeof k !== "number" || Math.floor(k) !== k || k < r.lo || k > r.hi) fail(t.line, "Array index out of bounds.");
            r = r.array[k-r.lo];
          } else if (r.type === "string" && Number.isInteger(k) && k >= 1 && k <= r.v.length) {
            var str = r;
            r = {type:"char", fixed:str.fixed,
              get v() { return str.v.charAt(k-1); },
              set v(ch) { str.v = str.v.slice(0,k-1) + ch + str.v.slice(k); }
            };
          } else {
            fail(t.line, "Invalid index.");
          }
        }
        return r;
      }
      var read = function (env) {
        if (!indices.length && !env[t.word] && (routines[t.word] || builtins[t.word])) return call(t, [], env);
        var r = ref(env);
        if (r.array) fail(t.line, "Array index required.");
        return r.v;
      };
      read.ref = ref;
      read.nameToken = t.word;
      return read;
    }
    function argumentsList() {
      var args = [];
      if (match("(") && !match(")")) {
        do { args.push(expr()); } while (match(","));
        expect(")");
      }
      return args;
    }
    function primary() {
      var t = tok();
      if (match("(")) { var p = expr(); expect(")"); return p; }
      if (match("+") || match("-") || match("not")) {
        var operand = primary();
        return function (env) { var a = operand(env); return t.word === "not" ? (typeof a==="number" ? ~a : !a) : t.word === "-" ? -a : +a; };
      }
      if (match("#value")) {
        var literal = t.value;
        if (typeof literal === "string") {
          while (at("#value") && typeof tok().value === "string") literal += tokens[pos++].value;
        }
        return value(literal);
      }
      if (match("true")) return value(true);
      if (match("false")) return value(false);
      id();
      if (at("(")) {
        var args = argumentsList();
        return function (env) { return call(t, args, env); };
      }
      return reference(t);
    }
    function binary(lhs, op, rhs) {
      return function (env) {
        var a = lhs(env);
        if ((op.word === "and" && a === false) || (op.word === "or" && a === true)) return a;
        var b = rhs(env);
        if ((op.word === "/" || op.word === "div" || op.word === "mod") && b === 0) fail(op.line, "Division by zero.");
        switch (op.word) {
          case "+": return bounded(a + b);
          case "-": return a - b;
          case "*": return a * b;
          case "/": return a / b;
          case "div": return trunc(a / b);
          case "mod": return a % b;
          case "=": return a === b;
          case "<>": return a !== b;
          case ">": return a > b;
          case "<": return a < b;
          case "<=": return a <= b;
          case ">=": return a >= b;
          case "and": return typeof a==="number" ? a & b : !!(a && b);
          case "or": return typeof a==="number" ? a | b : !!(a || b);
          case "xor": return typeof a === "boolean" ? a !== b : a ^ b;
        }
      };
    }
    function expr(level) {
      level = level || 0;
      if (level === 3) return primary();
      var words = ["= <> < > <= >=", "+ - or xor", "* / div mod and"][level];
      var e = expr(level+1);
      while (oneOf(tok().word, words)) e = binary(e, tokens[pos++], expr(level+1));
      return e;
    }
    function trunc(x) { return x < 0 ? Math.ceil(x) : Math.floor(x); }
    var queued = [], echo = null;
    function ask(msg, kind, remaining, n) {
      if (queued.length) { echo = null; return queued.shift(); }
      if (answer >= answers.length) {
        throw { __needInput:true, prompt:msg, kind:kind || "char", remaining:remaining || 1, line:n };
      }
      var raw = bounded(String(answers[answer++]));
      echo = raw;
      if (remaining > 1 && !oneOf(kind, "char string")) {
        queued = raw.trim().split(/\s+/);
        return queued.shift();
      }
      return raw;
    }
    function readValue(ref, prompt, n, remaining) {
      var raw = ask(prompt,ref.type,remaining,n);
      var x = raw;
      if (oneOf(ref.type, integers)) {
        if (!/^[+-]?\d+$/.test(raw.trim())) fail(n, "Enter a whole number.");
        x = Number(raw);
      } else if (oneOf(ref.type, "real single double extended")) {
        if (!raw.trim() || !isFinite(Number(raw))) fail(n, "Enter a number.");
        x = Number(raw);
      } else if (ref.type === "char") x = raw.charAt(0);
      else if (ref.type === "boolean") {
        if (!/^(true|false)$/i.test(raw)) fail(n, "Enter TRUE or FALSE.");
        x = raw.toLowerCase() === "true";
      }
      writeCell(ref,x,n);
      if (echo !== null) { screen.write(echo); screen.newline(); }
    }
    function printStmt(t) {
      var chunks = [];
      if (match("(") && !match(")")) {
        do {
          var arg = expr(), width = null, decimals = null;
          if (match(":")) { width = expr(); if (match(":")) decimals = expr(); }
          chunks.push({arg:arg,width:width,decimals:decimals});
        } while (match(","));
        expect(")");
      }
      return function (env) {
        for (var i=0; i<chunks.length; i++) {
          var part = chunks[i], v = part.arg(env), size = part.width ? part.width(env) : 0;
          if (part.decimals) {
            var d = part.decimals(env);
            if (typeof v !== "number" || d < 0 || d > 20 || d !== Math.floor(d)) fail(t.line, "Expected a number and 0–20 decimal places.");
            v = v.toFixed(d);
          }
          if (typeof v === "boolean") v = v ? "TRUE" : "FALSE";
          var s = String(v);
          checkSize(size, MAX_CHARS);
          if (size > s.length) s = new Array(Math.floor(size)-s.length+1).join(" ") + s;
          screen.write(s);
        }
        if (t.word === "writeln") screen.newline();
      };
    }
    function inputStmt(t) {
      var items = [];
      if (match("(") && !match(")")) {
        do { var v = id(); items.push({ref:reference(v).ref, prompt:"Enter " + v.value + ":"}); } while (match(","));
        expect(")");
      }
      return function (env) {
        // A standalone ReadLn is a terminal pause. The web console stays open.
        for (var i=0; i<items.length; i++) readValue(items[i].ref(env), items[i].prompt, t.line,items.length-i);
        queued = [];
      };
    }
    function sequence(stop) {
      var list = [];
      while (!at(stop)) {
        if (at("#end")) expected(stop);
        if (match(";")) continue;
        list.push(statement());
        if (!at(stop)) expect(";");
      }
      expect(stop);
      return function (env) {
        for (var i=0; i<list.length; i++) {
          var signal = list[i](env);
          if (signal) return signal;
        }
      };
    }
    function choice(t) {
      var subject = expr(), alternatives = [], otherwise = null;
      expect("of");
      while (!at("end") && !at("else")) {
        var labels = [];
        do {
          var lo = expr(), hi = match("..") ? expr() : null;
          labels.push({lo:lo,hi:hi});
        } while (match(","));
        expect(":");
        alternatives.push({labels:labels,action:statement()});
        if (!at("end") && !at("else")) expect(";");
      }
      if (match("else")) otherwise = sequence("end"); else expect("end");
      return function (env) {
        var x = subject(env);
        for (var i=0; i<alternatives.length; i++) {
          var branch = alternatives[i];
          for (var j=0; j<branch.labels.length; j++) {
            tick(t.line);
            var label = branch.labels[j], a = label.lo(env);
            if (label.hi ? x >= a && x <= label.hi(env) : x === a) return branch.action(env);
          }
        }
        if (otherwise) return otherwise(env);
      };
    }
    function statement() {
      var t = tok(), n = t.line;
      if (match("begin")) return sequence("end");
      if (match("writeln") || match("write")) return printStmt(t);
      if (match("readln") || match("read")) return inputStmt(t);
      if (match("case")) return choice(t);
      if (match("break") || match("continue") || match("exit")) return value(t.word);
      if (match("if")) {
        var cond = expr(); expect("then");
        var yes = statement(), no = match("else") ? statement() : null;
        return function (env) { return cond(env) ? yes(env) : no ? no(env) : null; };
      }
      if (match("while") || match("repeat")) {
        var pre = t.word === "while", test, loop;
        if (pre) { test = expr(); expect("do"); loop = statement(); }
        else { loop = sequence("until"); test = expr(); }
        return function (env) {
          while (!pre || test(env)) {
            tick(n);
            var sig = loop(env);
            if (sig === "exit") return sig;
            if (sig === "break" || (!pre && test(env))) break;
          }
        };
      }
      if (match("for")) {
        var counter = reference(id()).ref; expect(":=");
        var from = expr(), down = match("downto"); if (!down) expect("to");
        var to = expr(); expect("do"); var body = statement();
        return function (env) {
          var dst = counter(env), first = from(env), last = to(env);
          if (dst.type === "char" && typeof first === "string" && typeof last === "string") {
            first = first.charCodeAt(0); last = last.charCodeAt(0);
          }
          if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) fail(n, "Integer or character loop bounds required.");
          for (var i=first; down ? i >= last : i <= last; i += down ? -1 : 1) {
            tick(n); writeCell(dst,dst.type==="char" ? String.fromCharCode(i) : i,n);
            var sig = body(env);
            if (sig === "exit") return sig;
            if (sig === "break") break;
          }
        };
      }
      if (at(";")) return value(null);
      id();
      if (at("[") || at(":=")) {
        var destination = reference(t).ref; expect(":="); var rhs = expr();
        return function (env) { writeCell(destination(env),rhs(env),n); };
      }
      var args = argumentsList();
      return function (env) {
        if (t.word === "readkey" && !args.length) return; // Terminal pause.
        call(t,args,env);
      };
    }
    function names() {
      var list = [];
      do { list.push(id()); } while (match(","));
      return list;
    }
    function parseType() {
      var bounds = [];
      while (match("array")) {
        expect("[");
        do {
          var a = expr(); expect(".."); var b = expr();
          bounds.push([a,b]);
        } while (match(","));
        expect("]"); expect("of");
      }
      var inherited = aliases[tok().word];
      if (inherited) {
        id();
        return {type:inherited.type,bounds:bounds.concat(inherited.bounds)};
      }
      return {type:plainType(),bounds:bounds};
    }
    function declarations() {
      var list = [];
      while (at("const") || at("var") || at("type")) {
        var section = tokens[pos++].word;
        while (tok().kind === "id" && !oneOf(tok().word,"begin const var type procedure function")) {
          if (section === "type") {
            var alias = id();
            expect("=");
            aliases[alias.word] = parseType();
          } else {
            var ns = names(), spec = {type:"const",bounds:[]}, init = null;
            if (match(":")) spec = parseType();
            else if (section !== "const") expected("':'");
            if (section === "const" || at("=")) { expect("="); init = expr(); }
            list.push({ns:ns,type:spec.type,bounds:spec.bounds,init:init,fixed:section==="const"});
          }
          expect(";");
        }
      }
      return list;
    }
    function initialize(list,env) {
      list.forEach(function (d) {
        d.ns.forEach(function (t) {
          if (Object.prototype.hasOwnProperty.call(env,t.word)) fail(t.line, "Duplicate identifier " + t.value + ".");
          if (d.bounds.length > 8) fail(t.line, "Too many array dimensions.");
          var spans = d.bounds.map(function (pair) {
            var a = pair[0](env), b = pair[1](env);
            if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || b<a) fail(t.line,"Invalid array bounds.");
            return {lo:a,hi:b};
          });
          function allocate(dim) {
            var r = cell(d.type,initial(d.type));
            if (dim < spans.length) {
              r.lo = spans[dim].lo; r.hi = spans[dim].hi;
              var length = r.hi - r.lo + 1;
              cells += length; checkSize(cells, MAX_ITEMS);
              r.array = [];
              for (var j=0; j<length; j++) r.array.push(allocate(dim+1));
            }
            return r;
          }
          var r = allocate(0);
          if (d.init) writeCell(r,d.init(env),t.line);
          r.fixed = d.fixed;
          env[t.word] = r;
        });
      });
    }
    function routine() {
      var fn = match("function"); if (!fn) expect("procedure");
      var t = id(), params = [];
      if (match("(") && !match(")")) {
        do {
          var byRef = match("var"), fixed = !byRef && match("const"), ns = names();
          expect(":");
          var spec = parseType();
          ns.forEach(function (p) {
            params.push({name:p.word,type:spec.type,dimensions:spec.bounds.length,ref:byRef,fixed:fixed});
          });
        } while (match(";"));
        expect(")");
      }
      var ret = null;
      if (fn) { expect(":"); ret = plainType(); }
      expect(";");
      var outerAliases = aliases;
      aliases = Object.create(outerAliases);
      var decl = declarations(); expect("begin");
      aliases = outerAliases;
      routines[t.word] = {params:params,decl:decl,ret:ret,body:sequence("end")};
      expect(";");
    }
    function call(t,args,env) {
      var k = t.word, n=t.line, r=routines[k];
      tick(n);
      if (oneOf(k,"length low high") && args.length===1 && args[0].ref && env[args[0].nameToken] && !r) {
        var target = args[0].ref(env);
        if (target && target.array) return k==="low" ? target.lo : k==="high" ? target.hi : target.array.length;
        if (target) return k==="low" ? 1 : String(target.v).length;
      }
      if (k === "inc" || k === "dec") {
        if (!args[0] || !args[0].ref || args.length>2) fail(n, "Expected a variable and optional step.");
        var dest = args[0].ref(env);
        var increment = (k === "inc" ? 1 : -1)*(args[1] ? args[1](env) : 1);
        writeCell(dest,dest.type==="char" ? String.fromCharCode(dest.v.charCodeAt(0)+increment) : dest.v + increment,n);
        return;
      }
      if (builtins[k]) {
        var values = args.map(function (fn) { return fn(env); });
        var result;
        try { result = builtins[k].apply(null,values); }
        catch (error) {
          if (error.__needInput || error.line) throw error;
          fail(n,error.message);
        }
        if (typeof result === "number" && !Number.isFinite(result)) fail(n,"Invalid arguments to " + k + ".");
        return bounded(result);
      }
      if (!r) fail(n, "Unknown routine '" + t.value + "'.");
      if (args.length !== r.params.length) fail(n, "Incorrect argument count for " + t.value + ".");
      if (++depth>96) fail(n, "Maximum call depth exceeded.");
      var local = Object.create(globals);
      r.params.forEach(function (param,j) {
        if ((param.ref || param.dimensions) && !args[j].ref) fail(n, "Expected variable for var parameter or array.");
        if (param.dimensions) {
          var actual = args[j].ref(env);
          if (!actual.array || actual.type !== param.type) fail(n, "Array argument expected.");
          function copyArray(r) {
            if (!r.array) return cell(r.type,r.v,param.fixed);
            cells += r.array.length; checkSize(cells,MAX_ITEMS);
            return {type:r.type,lo:r.lo,hi:r.hi,array:r.array.map(copyArray)};
          }
          local[param.name] = param.ref ? actual : copyArray(actual);
        } else if (param.ref) local[param.name] = args[j].ref(env);
        else {
          local[param.name] = cell(param.type,initial(param.type));
          writeCell(local[param.name],args[j](env),n);
          local[param.name].fixed = param.fixed;
        }
      });
      if (r.ret) local.result = local[k] = cell(r.ret, initial(r.ret));
      initialize(r.decl,local);
      r.body(local); depth--;
      return r.ret ? local[k].v : null;
    }
    builtins.clrscr = screen.clear;
    builtins.textcolor = screen.foreground;
    builtins.textbackground = screen.background;
    builtins.normvideo = screen.normal;
    builtins.gotoxy = screen.move;
    builtins.wherex = screen.whereX;
    builtins.wherey = screen.whereY;
    builtins.clreol = screen.clearLine;
    builtins.readkey = function () { return ask("Press a key:").charAt(0); };
    builtins.length = function (v) { return String(v).length; };
    builtins.upcase = builtins.uppercase = function (v) { return String(v).toUpperCase(); };
    builtins.lowercase = function (v) { return String(v).toLowerCase(); };
    builtins.sqr = function (v) { return v*v; };
    builtins.sqrt = Math.sqrt; builtins.abs = Math.abs; builtins.trunc = trunc;
    builtins.round = function (v) { var a = Math.floor(v); return v-a === .5 && a%2 === 0 ? a : Math.round(v); };
    builtins.odd = function (v) { return Math.abs(v)%2 === 1; };
    builtins.chr = function (v) { return String.fromCharCode(v); };
    builtins.ord = function (v) { return String(v).charCodeAt(0); };
    builtins.random = function (v) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      var number = seed / 4294967296;
      return v === undefined ? number : Math.floor(number * v);
    };
    builtins.frac = function (v) { return v - trunc(v); };
    builtins.exp = Math.exp; builtins.ln = Math.log;
    builtins.sin = Math.sin; builtins.cos = Math.cos; builtins.arctan = Math.atan;
    builtins.tan = Math.tan; builtins.power = Math.pow; builtins.int = trunc;
    builtins.max = Math.max; builtins.min = Math.min;
    builtins.pred = function (v) { return typeof v==="string" ? String.fromCharCode(v.charCodeAt(0)-1) : v-1; };
    builtins.succ = function (v) { return typeof v==="string" ? String.fromCharCode(v.charCodeAt(0)+1) : v+1; };
    builtins.copy = function (s,i,count) { return String(s).substr(Math.max(0,i-1),count); };
    builtins.pos = function (sub,s) { return String(s).indexOf(sub)+1; };
    builtins.concat = function () { return Array.from(arguments).reduce(function (s,v) { return bounded(s+v); },""); };
    builtins.trim = function (v) { return String(v).trim(); };
    builtins.inttostr = builtins.floattostr = String;
    builtins.strtoint = builtins.strtofloat = Number;
    builtins.randomize = function () {};
    globals.pi = cell("real",Math.PI,true);
    // Retain the website's original short WriteLn / assignment exercises.
    // A complete program still requires an explicit begin ... end. block.
    var snippet = at("write") || at("writeln") || (tok().kind === "id" && tokens[pos+1].word === ":=");
    if (snippet) {
      for (var i=0; i<tokens.length-1; i++) {
        var token=tokens[i];
        if (token.kind==="id" && tokens[i+1].word===":=" && !globals[token.word]) {
          globals[token.word] = cell("auto",0);
        }
      }
      var eof=tokens.pop();
      tokens.unshift({word:"begin",line:1});
      tokens.push({word:"end",line:eof.line},{word:".",line:eof.line},eof);
    }
    if (match("program")) {
      id();
      if (match("(")) { names(); expect(")"); }
      expect(";");
    }
    if (match("uses")) {
      do {
        var unit = id();
        if (!oneOf(unit.word,"crt math sysutils system")) fail(unit.line,"Supported classroom units: Crt, Math and SysUtils.");
        if (unit.word !== "crt") continue;
        "black blue green cyan red magenta brown lightgray darkgray lightblue lightgreen lightcyan lightred lightmagenta yellow white".split(" ").forEach(function (key,i) {
          globals[key] = cell("integer", i, true);
        });
      } while (match(","));
      expect(";");
    }
    var vars = declarations();
    while (at("procedure") || at("function")) routine();
    expect("begin");
    var program = sequence("end");
    expect(".");
    if (!at("#end")) expected("end of file");
    if (options && options.checkOnly) return "";
    try {
      initialize(vars,globals);
      program(globals);
      return screen.snapshot(options,false);
    } catch (error) {
      options.partial = screen.snapshot(options,!!error.__needInput);
      throw error;
    }
  }

  // Replaying previous answers is cheap for small classroom programs. Keep the
  // random sequence stable when a ReadLn causes the program to be revisited.
  function evaluate(job) {
    const options = { checkOnly: job.checkOnly, seed: job.seed };
    try {
      const text = runPascal(job.code, job.inputs, options);
      return { text, colors: options.colors, backgrounds: options.backgrounds, checked: !!job.checkOnly };
    } catch (error) {
      const reply = { text: options.partial || "", colors: options.colors, backgrounds: options.backgrounds, line: error.line };
      if (error.__needInput) {
        reply.prompt = error.prompt;
        reply.kind = error.kind;
        reply.remaining = error.remaining;
      } else {
        reply.error = error.message || "Execution failed.";
      }
      return reply;
    }
  }

  function createWorker() {
    // A Blob lets the exact same interpreter work in a downloaded HTML file.
    const url = URL.createObjectURL(new Blob(["(", installPascal.toString(), ")(self);"],
      { type: "text/javascript" }));
    try { return new Worker(url); }
    finally { URL.revokeObjectURL(url); }
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {runPascal, evaluate};
  } else if (typeof document === "undefined") {
    root.onmessage = event => root.postMessage(evaluate(event.data));
  } else {
    root.NDPascal = {createWorker};
  }
})(typeof self !== "undefined" ? self : globalThis);

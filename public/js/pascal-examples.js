// Bundled for local files, without fetching examples over the network.
window.NDPascalExamples = [
  {
    "name": "AddNumbers.pas",
    "label": "Add two numbers",
    "code": "program AddNumbers;\nuses Crt;\nvar\n  a, b : Integer;\nbegin\n  ClrScr;\n  Write('First number: ');\n  ReadLn(a);\n  Write('Second number: ');\n  ReadLn(b);\n  TextColor(LightCyan);\n  WriteLn('Total = ', a + b);\n  ReadLn;\nend."
  },
  {
    "name": "HelloND.pas",
    "label": "Hello & colours",
    "code": "program HelloND;\nuses Crt;\nbegin\n  ClrScr;\n  TextColor(LightCyan);\n  WriteLn('Welcome to ND ICT HUB');\n  TextColor(Yellow);\n  writeln('Charm Pascal Practical Lab');\n  ReadLn;\nend."
  },
  {
    "name": "Sum.pas",
    "label": "Sum Program",
    "code": "program SumNumbers;\nvar a, b, total : integer;\nbegin\n  a := 15;\n  b := 25;\n  total := a + b;\n  writeln('Total = ', total);\nend."
  },
  {
    "name": "GradeChecker.pas",
    "label": "Grade checker",
    "code": "program GradeChecker;\nuses Crt;\nvar\n  marks : integer;\nbegin\n  ClrScr;\n  writeln('Enter marks (0-100):');\n  readln(marks);\n  if marks >= 75 then\n    writeln('Grade: A (Distinction)')\n  else if marks >= 50 then\n    writeln('Grade: Pass')\n  else\n    writeln('Grade: Fail');\n  ReadLn;\nend."
  },
  {
    "name": "SumNumbers.pas",
    "label": "Running total · for",
    "code": "program SumNumbers;\nuses Crt;\nvar\n  i, total : integer;\nbegin\n  ClrScr;\n  total := 0;\n  for i := 1 to 5 do\n  begin\n    total := total + i;\n    writeln('i = ', i, ' | total = ', total);\n  end;\n  writeln('Final Sum = ', total);\n  ReadLn;\nend."
  },
  {
    "name": "EvenNumbers.pas",
    "label": "Even numbers · while",
    "code": "program EvenNumbers;\nuses Crt;\nvar n : Integer;\nbegin\n  ClrScr;\n  n := 1;\n  while n <= 10 do\n  begin\n    if n mod 2 = 0 then\n      Write(n, ' ');\n    Inc(n);\n  end;\n  ReadLn;\nend."
  },
  {
    "name": "Countdown.pas",
    "label": "Countdown · repeat",
    "code": "program Countdown;\nuses Crt;\nvar n: Integer;\nbegin\n  ClrScr;\n  n := 5;\n  repeat\n    Write(n, ' ');\n    Dec(n);\n  until n = 0;\n  WriteLn('Go!');\n  ReadLn;\nend."
  },
  {
    "name": "Exam.pas",
    "label": "Exam results · case",
    "code": "program Exam;\nuses Crt;\nvar marks : Integer;\nbegin\n  ClrScr;\n  Write('Marks (0-100): ');\n  ReadLn(marks);\n  case marks of\n    75..100: WriteLn('A');\n    65..74:  WriteLn('B');\n    50..64:  WriteLn('C');\n    35..49:  WriteLn('S');\n    0..34:   WriteLn('W');\n  else\n    WriteLn('Check marks');\n  end;\n  ReadKey;\nend."
  },
  {
    "name": "Average.pas",
    "label": "Average · array input",
    "code": "program Average;\nuses Crt;\nvar\n  marks : array[1..3] of Integer;\n  i, total : Integer;\nbegin\n  ClrScr;\n  total := 0;\n  for i := 1 to 3 do\n  begin\n    Write('Mark ', i, ': ');\n    ReadLn(marks[i]);\n    Inc(total, marks[i]);\n  end;\n  WriteLn('Mean = ', total / 3:0:2);\n  ReadLn;\nend."
  },
  {
    "name": "AreaCalc.pas",
    "label": "Area · procedure",
    "code": "program AreaCalc;\nuses Crt;\nvar\n  w, h : integer;\n\nprocedure ShowArea(a, b : integer);\nbegin\n  writeln('Width = ', a, ', Height = ', b);\n  writeln('Area = ', a * b);\nend;\n\nbegin\n  ClrScr;\n  w := 8;\n  h := 5;\n  ShowArea(w, h);\n  ReadLn;\nend."
  },
  {
    "name": "Maths.pas",
    "label": "Square · function",
    "code": "program Maths;\nuses Crt;\nfunction Square(n: Integer): Integer;\nbegin\n  Square := n * n;\nend;\nbegin\n  ClrScr;\n  WriteLn('7 x 7 = ', Square(7));\n  ReadLn;\nend."
  },
  {
    "name": "MyProgram.pas",
    "label": "Starter program",
    "code": "program MyProgram;\nuses Crt;\nbegin\n  ClrScr;\n  { Write your code here }\n  WriteLn('Hello!');\n  ReadLn;\nend."
  }
];

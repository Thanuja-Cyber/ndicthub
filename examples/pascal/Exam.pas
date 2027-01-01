program Exam;
uses Crt;
var marks : Integer;
begin
  ClrScr;
  Write('Marks (0-100): ');
  ReadLn(marks);
  case marks of
    75..100: WriteLn('A');
    65..74:  WriteLn('B');
    50..64:  WriteLn('C');
    35..49:  WriteLn('S');
    0..34:   WriteLn('W');
  else
    WriteLn('Check marks');
  end;
  ReadKey;
end.

program Average;
uses Crt;
var
  marks : array[1..3] of Integer;
  i, total : Integer;
begin
  ClrScr;
  total := 0;
  for i := 1 to 3 do
  begin
    Write('Mark ', i, ': ');
    ReadLn(marks[i]);
    Inc(total, marks[i]);
  end;
  WriteLn('Mean = ', total / 3:0:2);
  ReadLn;
end.

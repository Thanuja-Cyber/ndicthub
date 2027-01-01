program SumNumbers;
uses Crt;
var
  i, total : integer;
begin
  ClrScr;
  total := 0;
  for i := 1 to 5 do
  begin
    total := total + i;
    writeln('i = ', i, ' | total = ', total);
  end;
  writeln('Final Sum = ', total);
  ReadLn;
end.

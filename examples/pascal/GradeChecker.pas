program GradeChecker;
uses Crt;
var
  marks : integer;
begin
  ClrScr;
  writeln('Enter marks (0-100):');
  readln(marks);
  if marks >= 75 then
    writeln('Grade: A (Distinction)')
  else if marks >= 50 then
    writeln('Grade: Pass')
  else
    writeln('Grade: Fail');
  ReadLn;
end.

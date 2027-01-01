program AddNumbers;
uses Crt;
var
  a, b : Integer;
begin
  ClrScr;
  Write('First number: ');
  ReadLn(a);
  Write('Second number: ');
  ReadLn(b);
  TextColor(LightCyan);
  WriteLn('Total = ', a + b);
  ReadLn;
end.

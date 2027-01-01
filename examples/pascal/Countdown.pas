program Countdown;
uses Crt;
var n: Integer;
begin
  ClrScr;
  n := 5;
  repeat
    Write(n, ' ');
    Dec(n);
  until n = 0;
  WriteLn('Go!');
  ReadLn;
end.

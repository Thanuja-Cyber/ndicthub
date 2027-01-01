program Maths;
uses Crt;
function Square(n: Integer): Integer;
begin
  Square := n * n;
end;
begin
  ClrScr;
  WriteLn('7 x 7 = ', Square(7));
  ReadLn;
end.

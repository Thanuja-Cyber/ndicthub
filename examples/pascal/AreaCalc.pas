program AreaCalc;
uses Crt;
var
  w, h : integer;

procedure ShowArea(a, b : integer);
begin
  writeln('Width = ', a, ', Height = ', b);
  writeln('Area = ', a * b);
end;

begin
  ClrScr;
  w := 8;
  h := 5;
  ShowArea(w, h);
  ReadLn;
end.

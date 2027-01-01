program EvenNumbers;
uses Crt;
var n : Integer;
begin
  ClrScr;
  n := 1;
  while n <= 10 do
  begin
    if n mod 2 = 0 then
      Write(n, ' ');
    Inc(n);
  end;
  ReadLn;
end.

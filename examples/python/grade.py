marks = int(input("Marks: "))
if not 0 <= marks <= 100:
    print("Invalid")
elif marks >= 75:
    print("A")
elif marks >= 65:
    print("B")
elif marks >= 50:
    print("C")
elif marks >= 35:
    print("S")
else:
    print("W")

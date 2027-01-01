try:
    n = int(input("Divide 60 by: "))
    print(60 / n)
except ValueError:
    print("Enter an integer")
except ZeroDivisionError:
    print("Cannot divide by zero")

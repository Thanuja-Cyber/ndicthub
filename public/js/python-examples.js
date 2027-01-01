window.NDPythonExamples=[
  {
    "name": "hello.py",
    "label": "Hello World",
    "code": "name = \"ND ICT HUB\"\nprint(\"Welcome to\", name)\nprint(\"ආයුබෝවන්!\")\n"
  },
  {
    "name": "add.py",
    "label": "Add two numbers",
    "code": "a = int(input(\"First number: \"))\nb = int(input(\"Second number: \"))\nprint(\"Total =\", a + b)\n"
  },
  {
    "name": "table.py",
    "label": "For loop · times table",
    "code": "n = int(input(\"Number: \"))\nfor i in range(1, 13):\n    print(n, \"x\", i, \"=\", n * i)\n"
  },
  {
    "name": "grade.py",
    "label": "Grades · if / elif",
    "code": "marks = int(input(\"Marks: \"))\nif not 0 <= marks <= 100:\n    print(\"Invalid\")\nelif marks >= 75:\n    print(\"A\")\nelif marks >= 65:\n    print(\"B\")\nelif marks >= 50:\n    print(\"C\")\nelif marks >= 35:\n    print(\"S\")\nelse:\n    print(\"W\")\n"
  },
  {
    "name": "average.py",
    "label": "Average · lists",
    "code": "marks = []\nfor i in range(3):\n    marks.append(float(input(\"Mark: \")))\nprint(\"Mean = {:.2f}\".format(sum(marks) / len(marks)))\n"
  },
  {
    "name": "even.py",
    "label": "Even numbers · while loop",
    "code": "n = 2\nwhile n <= 20:\n    print(n, end=\" \")\n    n += 2\n"
  },
  {
    "name": "factorial.py",
    "label": "Functions · recursion",
    "code": "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(6))\n"
  },
  {
    "name": "words.py",
    "label": "Dictionary · word counts",
    "code": "counts = {}\nfor word in \"red blue red red green\".split():\n    counts[word] = counts.get(word, 0) + 1\nfor word in sorted(counts):\n    print(word, counts[word])\n"
  },
  {
    "name": "binary.py",
    "label": "Number systems",
    "code": "n = int(input(\"Decimal: \"))\nprint(\"Binary:\", bin(n))\nprint(\"Hex:\", hex(n))\n"
  },
  {
    "name": "maths.py",
    "label": "Import math",
    "code": "import math\nradius = 5\narea = math.pi * radius ** 2\nprint(\"Area = {:.2f}\".format(area))\n"
  },
  {
    "name": "errors.py",
    "label": "Handle exceptions",
    "code": "try:\n    n = int(input(\"Divide 60 by: \"))\n    print(60 / n)\nexcept ValueError:\n    print(\"Enter an integer\")\nexcept ZeroDivisionError:\n    print(\"Cannot divide by zero\")\n"
  },
  {
    "name": "squares.py",
    "label": "List comprehension",
    "code": "values = [n ** 2 for n in range(1, 6)]\nprint(values)\nprint(\"Sum =\", sum(values))\n"
  },
  {
    "name": "student.py",
    "label": "Classes and objects",
    "code": "class Student:\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks\n\n    def report(self):\n        print(self.name, max(self.marks))\n\nstudent = Student(\"Nimali\", [65, 90, 82])\nstudent.report()\n"
  }
];

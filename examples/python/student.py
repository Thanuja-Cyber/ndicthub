class Student:
    def __init__(self, name, marks):
        self.name = name
        self.marks = marks

    def report(self):
        print(self.name, max(self.marks))

student = Student("Nimali", [65, 90, 82])
student.report()

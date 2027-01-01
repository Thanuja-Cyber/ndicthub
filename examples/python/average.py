marks = []
for i in range(3):
    marks.append(float(input("Mark: ")))
print("Mean = {:.2f}".format(sum(marks) / len(marks)))

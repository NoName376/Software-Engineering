def analyze_marks(marks, pass_mark=50):
    if not marks:
        print("The list of marks cannot be empty.")

    for mark in marks:
        # Check if type is numeric (exclude booleans, which are a subclass of int in Python)
        if type(mark) not in (int, float):
            print(
                f"Invalid mark value '{mark}'. All marks must be numeric."
            )

        if mark < 0 or mark > 100:
            print(
                f"Mark value '{mark}' is out of range. Must be between 0 and 100."
            )

    total_marks = sum(marks)
    count = len(marks)
    passed_count = sum(1 for mark in marks if mark >= pass_mark)

    return {
        "average": total_marks / count,
        "highest": max(marks),
        "lowest": min(marks),
        "pass_rate": (passed_count / count) * 100,
    }


if __name__ == "__main__":
    print(analyze_marks([40, 60, 80], 50))
    print(analyze_marks([100], 50))
    print(analyze_marks([49.5, 50], 50))
    print(analyze_marks([]))
    print(analyze_marks([40, "60"]))
    print(analyze_marks([-1, 50, 101]))

def analyze_marks(marks, pass_mark=50):
    # Validate empty list
    if not marks:
        print("Error: Marks list cannot be empty.")
        return None

    # Validate elements, types, and range
    for mark in marks:
        if isinstance(mark, bool) or not isinstance(mark, (int, float)):
            print(f"Error: Non-numeric value found in marks: {mark}")
            return None
        if mark < 0 or mark > 100:
            print(f"Error: Mark out of range [0, 100]: {mark}")
            return None

    # Calculate statistics
    avg_mark = round(sum(marks) / len(marks), 2)
    highest_mark = max(marks)
    lowest_mark = min(marks)
    
    passed_count = sum(1 for mark in marks if mark >= pass_mark)
    pass_rate = round((passed_count / len(marks)) * 100, 2)

    return {
        "average": avg_mark,
        "highest": highest_mark,
        "lowest": lowest_mark,
        "pass_rate": pass_rate
    }


print(analyze_marks([40, 60, 80], 50))
print(analyze_marks([100], 50))
print(analyze_marks([49.5, 50], 50))
print(analyze_marks([]))
print(analyze_marks([40, "60"]))
print(analyze_marks([-1, 50, 101]))

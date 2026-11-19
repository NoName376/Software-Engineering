def analyze_student_marks(marks, pass_mark=50):
    """
    Analyzes a list of student marks and calculates performance metrics.
    
    Parameters:
        marks (list): List of numeric marks (0 to 100).
        pass_mark (int/float): Minimum score required to pass (default: 50).
        
    Returns:
        dict or None: Dictionary containing average, highest, lowest, and pass_rate.
                      Returns None if validation fails.
    """
    # 1. Check if input is a list
    if not isinstance(marks, list):
        print(f"Error: Input 'marks' must be a list. Received type: {type(marks).__name__}")
        return None

    # 2. Check for empty list
    if not marks:
        print("Error: The provided marks list is empty. Please provide at least one score.")
        return None

    # 3. Validate elements in list
    validated_marks = []
    for index, val in enumerate(marks):
        # Verify numeric type (bool is a subclass of int in Python, so exclude it)
        if isinstance(val, bool) or not isinstance(val, (int, float)):
            print(f"Error: Invalid element '{val}' at index {index}. All elements must be integers or floats.")
            return None
        
        # Verify range [0, 100]
        if not (0 <= val <= 100):
            print(f"Error: Element '{val}' at index {index} is out of permissible range. Valid range is 0 to 100.")
            return None

        validated_marks.append(float(val))

    # 4. Validate pass_mark parameter
    if isinstance(pass_mark, bool) or not isinstance(pass_mark, (int, float)):
        print(f"Error: Invalid 'pass_mark' threshold '{pass_mark}'. It must be a numeric value.")
        return None

    if not (0 <= pass_mark <= 100):
        print(f"Error: 'pass_mark' threshold '{pass_mark}' is out of range. Valid range is 0 to 100.")
        return None

    # 5. Perform Calculations
    total_students = len(validated_marks)
    highest_mark = max(validated_marks)
    lowest_mark = min(validated_marks)
    average_mark = round(sum(validated_marks) / total_students, 2)
    
    # Calculate passing students
    passing_students = sum(1 for score in validated_marks if score >= pass_mark)
    pass_rate = round((passing_students / total_students) * 100, 2)

    # 6. Format and return results
    return {
        "average": average_mark,
        "highest": highest_mark,
        "lowest": lowest_mark,
        "pass_rate": pass_rate
    }



print(analyze_student_marks([40, 60, 80], 50))
print(analyze_student_marks([100], 50))
print(analyze_student_marks([49.5, 50], 50))
print(analyze_student_marks([]))
print(analyze_student_marks([40, "60"]))
print(analyze_student_marks([-1, 50, 101]))
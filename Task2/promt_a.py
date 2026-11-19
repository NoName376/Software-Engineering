def analyze_student_marks(marks: list[float | int], threshold: float | int) -> dict:
    """Analyzes a list of student marks against a passing threshold score."""
    if not marks:
        return {"error": "The marks list is empty."}

    total_students = len(marks)
    above_threshold = [score for score in marks if score >= threshold]
    below_threshold = [score for score in marks if score < threshold]

    average_score = sum(marks) / total_students
    highest_score = max(marks)
    lowest_score = min(marks)

    pass_count = len(above_threshold)
    pass_percentage = (pass_count / total_students) * 100

    return {
        "summary": {
            "total_students": total_students,
            "average_score": round(average_score, 2),
            "highest_score": highest_score,
            "lowest_score": lowest_score,
        },
        "threshold_analysis": {
            "threshold": threshold,
            "passed_count": pass_count,
            "failed_count": len(below_threshold),
            "pass_percentage": round(pass_percentage, 2),
            "scores_above_or_equal": above_threshold,
            "scores_below": below_threshold,
        },
    }


print(analyze_student_marks([40, 60, 80], 50))
print(analyze_student_marks([100], 50))
print(analyze_student_marks([49.5, 50], 50))
print(analyze_student_marks([]))
print(analyze_student_marks([40, "60"]))
print(analyze_student_marks([-1, 50, 101]))
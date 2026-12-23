

from app.services.data_service import (
    analyze_dataset,
    calculate_correlation
)


def run_analysis_agent(topic: str, file_path: str = None):

    result = {
        "agent": "Data Analysis Agent",
        "status": "completed",
        "topic": topic,
        "analysis_methods": [
            "Descriptive statistics",
            "Exploratory data analysis",
            "Correlation analysis"
        ]
    }

    if file_path:

        result["dataset_analysis"] = analyze_dataset(file_path)

        try:
            result["correlation"] = calculate_correlation(
                file_path
            )
        except ValueError as error:
            result["correlation_note"] = str(error)

    else:

        result["message"] = (
            "No dataset supplied. "
            "Upload data before performing statistical analysis."
        )

    return result

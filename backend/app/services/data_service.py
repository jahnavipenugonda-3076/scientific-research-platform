
import pandas as pd
import numpy as np
from pathlib import Path


UPLOAD_DIR = Path(__file__).resolve().parents[2] / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def load_dataset(file_path: str):
    path = Path(file_path)

    if path.suffix.lower() == ".csv":
        return pd.read_csv(path)

    if path.suffix.lower() in [".xlsx", ".xls"]:
        return pd.read_excel(path)

    raise ValueError("Only CSV and Excel files are supported")


def analyze_dataset(file_path: str):

    df = load_dataset(file_path)

    numeric_df = df.select_dtypes(include=np.number)

    return {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": df.columns.tolist(),
        "missing_values": {
            str(k): int(v)
            for k, v in df.isnull().sum().items()
        },
        "duplicate_rows": int(df.duplicated().sum()),
        "numeric_summary": (
            numeric_df.describe().replace(
                {np.nan: None}
            ).to_dict()
        ),
        "data_types": {
            str(k): str(v)
            for k, v in df.dtypes.items()
        }
    }


def clean_dataset(file_path: str):

    df = load_dataset(file_path)

    # Remove duplicate records
    cleaned_df = df.drop_duplicates().copy()

    # Fill missing numeric values with column median
    numeric_columns = cleaned_df.select_dtypes(
        include=np.number
    ).columns

    for column in numeric_columns:
        median = cleaned_df[column].median()

        if pd.notna(median):
            cleaned_df[column] = cleaned_df[column].fillna(median)

    # Fill missing text values with a label
    text_columns = cleaned_df.select_dtypes(
        include=["object", "string"]
    ).columns

    for column in text_columns:
        cleaned_df[column] = cleaned_df[column].fillna(
            "Not Available"
        )

    return cleaned_df


def calculate_correlation(file_path: str):

    df = load_dataset(file_path)

    numeric_df = df.select_dtypes(include=np.number)

    if numeric_df.shape[1] < 2:
        raise ValueError(
            "At least two numeric columns are required"
        )

    correlation = numeric_df.corr()

    return {
        column: {
            str(k): (
                None if pd.isna(v) else round(float(v), 4)
            )
            for k, v in values.items()
        }
        for column, values in correlation.to_dict().items()
    }

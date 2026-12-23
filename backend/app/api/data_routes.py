
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.data_service import (
    analyze_dataset,
    clean_dataset,
    calculate_correlation
)


router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Upload CSV or Excel files only"
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File must be smaller than 10 MB"
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    file_id = uuid4().hex
    file_path = UPLOAD_DIR / f"{file_id}{extension}"

    try:
        with open(file_path, "wb") as buffer:
            buffer.write(content)

        analysis = analyze_dataset(str(file_path))

        return {
            "status": "success",
            "file_id": file_id,
            "filename": Path(file.filename or "").name,
            "analysis": analysis
        }

    except Exception as error:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail=f"Dataset processing failed: {str(error)}"
        )


@router.post("/clean/{file_id}")
def clean_uploaded_dataset(file_id: str):

    if not file_id.isalnum():
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID"
        )

    matches = [
        p for p in UPLOAD_DIR.glob(f"{file_id}.*")
        if p.suffix.lower() in ALLOWED_EXTENSIONS
    ]

    if not matches:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    try:
        cleaned = clean_dataset(str(matches[0]))

        output_path = UPLOAD_DIR / f"{file_id}_cleaned.csv"
        cleaned.to_csv(output_path, index=False)

        return {
            "status": "success",
            "cleaned_file": output_path.name,
            "rows_after_cleaning": len(cleaned),
            "columns": cleaned.columns.tolist()
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@router.get("/correlation/{file_id}")
def get_correlation(file_id: str):

    if not file_id.isalnum():
        raise HTTPException(
            status_code=400,
            detail="Invalid file ID"
        )

    matches = [
        p for p in UPLOAD_DIR.glob(f"{file_id}.*")
        if p.suffix.lower() in ALLOWED_EXTENSIONS
    ]

    if not matches:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    try:
        return {
            "status": "success",
            "correlation": calculate_correlation(
                str(matches[0])
            )
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
@router.get("/list")
def list_uploaded_datasets():
    files = []

    for path in UPLOAD_DIR.iterdir():
        if (
            path.is_file()
            and path.suffix.lower() in ALLOWED_EXTENSIONS
            and "_cleaned" not in path.stem
        ):
            files.append({
                "filename": path.name,
                "file_id": path.stem,
                "size": path.stat().st_size
            })

    return {
        "status": "success",
        "count": len(files),
        "datasets": files
    }
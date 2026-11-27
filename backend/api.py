from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import tempfile

from src.sequence_io import read_fasta
from src.sequence_analysis import analyze_sequence


app = FastAPI(
    title="DNA/RNA Sequence Analyzer",
    description="A bioinformatics tool for DNA and RNA sequence analysis",
    version="1.0.0"
)


# Frontend-backend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://dna-rna-sequence-analyzer-1.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "DNA/RNA Sequence Analyzer API is running!"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/api/analyze-fasta")
async def analyze_fasta(file: UploadFile = File(...)):

    allowed_extensions = {".fasta", ".fa", ".fna", ".fas"}

    extension = Path(file.filename or "").suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid FASTA file."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB."
        )

    try:
        with tempfile.TemporaryDirectory() as temp_dir:

            fasta_path = Path(temp_dir) / "uploaded.fasta"
            fasta_path.write_bytes(content)

            records = read_fasta(str(fasta_path))

            if not records:
                raise HTTPException(
                    status_code=400,
                    detail="No FASTA sequences found."
                )

            results = []

            for record in records:

                result = analyze_sequence(str(record.seq))
                result["id"] = record.id

                if result["type"] != "Invalid":
                    results.append(result)

            if not results:
                raise HTTPException(
                    status_code=400,
                    detail="No valid DNA or RNA sequences found."
                )

            return {
                "message": "Analysis completed successfully!",
                "total_sequences": len(results),
                "results": results
            }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(error)}"
        )
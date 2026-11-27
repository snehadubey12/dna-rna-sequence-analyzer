from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import tempfile

from src.sequence_io import read_fasta, read_genbank
from src.sequence_analysis import analyze_sequence


app = FastAPI(
    title="DNA/RNA Sequence Analyzer",
    description="A tool for DNA and RNA sequence analysis",
    version="1.0.0"
)


# CORS configuration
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
    return {
        "status": "healthy"
    }


@app.post("/api/analyze-fasta")
async def analyze_fasta(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid sequence file."
        )

    filename = file.filename.replace("\\", "/").split("/")[-1]
    extension = Path(filename).suffix.lower()

    fasta_extensions = [
        ".fasta",
        ".fa",
        ".fna",
        ".fas",
        ".txt"
    ]

    genbank_extensions = [
        ".gb",
        ".gbk",
        ".gbff",
        ".gbf"
    ]

    allowed_extensions = fasta_extensions + genbank_extensions

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Unsupported format. Upload FASTA, FASTA TXT, GB, GBK, GBFF or GBF files."
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 5 MB limit."
        )

    try:

        with tempfile.TemporaryDirectory() as temp_dir:

            temp_file = Path(temp_dir) / filename
            temp_file.write_bytes(contents)

            if extension in genbank_extensions:
                records = read_genbank(str(temp_file))
            else:
                records = read_fasta(str(temp_file))

        if not records:
            raise HTTPException(
                status_code=400,
                detail="No sequence records found in the uploaded file."
            )

        results = []

        for record in records:

            sequence = str(record.seq)

            analysis = analyze_sequence(sequence)

            if analysis["type"] == "Invalid":
                continue

            analysis["id"] = record.id

            results.append(analysis)

        if not results:
            raise HTTPException(
                status_code=400,
                detail="No valid DNA or RNA sequences found in the file."
            )

        return {
            "message": "Analysis completed successfully!",
            "total_sequences": len(results),
            "results": results
        }

    except HTTPException:
        raise

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file must contain readable sequence text."
        )

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to process the sequence file: {str(e)}"
        )
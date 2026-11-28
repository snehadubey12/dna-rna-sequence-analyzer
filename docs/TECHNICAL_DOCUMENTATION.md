# Technical Documentation
## DNA/RNA Sequence Analyzer

## 1. Project Overview

The DNA/RNA Sequence Analyzer is a Python-based bioinformatics application designed to analyze nucleotide sequences.

It supports DNA and RNA identification, nucleotide composition analysis, GC content calculation, transcription, translation, and Open Reading Frame (ORF) detection.

The application provides:
- Command-line interface (CLI).
- Web-based interface.
- FastAPI backend.
- TXT, CSV, and PDF report generation.
- FASTA and GenBank file uploads through the web application.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| Python 3 | Main programming language |
| Biopython | Biological sequence processing |
| FastAPI | Backend API development |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality |
| NumPy | Numerical computing dependency |
| Linux/Bash | Command-line execution and automation |
| Pytest | Automated testing |
| Render | Application deployment |

## 3. Project Architecture

The application follows a modular architecture.

### Frontend
- Accepts sequence file uploads.
- Sends files to the backend.
- Displays analysis results.
- Generates printable PDF reports.

### Backend
- Receives uploaded files through FastAPI.
- Validates file types and sizes.
- Identifies FASTA or GenBank files.
- Processes sequences and returns JSON results.

### Sequence Analysis Engine
- Identifies DNA and RNA sequences.
- Calculates nucleotide composition and GC content.
- Performs sequence transformations and translation.
- Detects ORFs and calculates ORF statistics.

### Report Generation
- Generates TXT reports.
- Generates CSV summaries.
- Generates printable PDF reports.
## 4. Core Modules and Their Functions

### 4.1 sequence_io.py

This module handles biological sequence file reading using Biopython's SeqIO module.

Functions:
- `read_fasta(filename)`: Reads sequences from FASTA files.
- `read_genbank(filename)`: Reads sequences from GenBank files.

Both functions check whether the specified file exists before parsing.

### 4.2 sequence_analysis.py

This module contains the main sequence analysis functions.

**Sequence identification**

Function: `identify_sequence(sequence)`

The function identifies nucleotide sequences automatically.

- DNA: A, T, G, C
- RNA: A, U, G, C
- Invalid: Empty sequences or sequences containing unsupported characters.

Sequences are converted to uppercase and spaces are removed before identification.

**GC content calculation**

Function: `calculate_gc_content(sequence)`

GC content is calculated as:

GC Content (%) = ((G count + C count) / Total sequence length) × 100

The result is rounded to two decimal places.

**Sequence analysis**

Function: `analyze_sequence(sequence)`

This function combines the main analysis operations and returns:
- Sequence type.
- Sequence length.
- Nucleotide composition.
- GC content.
- Complement.
- Reverse complement.
- RNA transcription.
- Protein translation.
- Complete codon count.
- Remaining bases.
- ORF information.
- ORF statistics.

Complement, reverse complement, and transcription are calculated for DNA sequences.

Only complete codons are translated. Remaining bases are reported separately.

### 4.3 orf_analysis.py

This module performs Open Reading Frame detection.

Functions:
- `find_orfs_in_strand(sequence, strand)`
- `find_orfs(sequence)`
- `calculate_orf_statistics(orfs)`

**ORF detection methodology**

1. DNA uses ATG as the start codon.
2. RNA uses AUG as the start codon.
3. DNA stop codons: TAA, TAG, TGA.
4. RNA stop codons: UAA, UAG, UGA.
5. The sequence is scanned in three reading frames.
6. Each detected start codon is followed until the first in-frame stop codon.
7. Complete ORFs are recorded.

For DNA, the reverse complement is also scanned.

Reverse-strand coordinates are converted into the coordinate system of the original sequence.

Reading frames:
- Forward: +1, +2, +3
- Reverse: -1, -2, -3

Each ORF record contains its strand, reading frame, start position, end position, length, nucleotide sequence, and translated protein.

**ORF statistics**

The `calculate_orf_statistics()` function calculates:
- Total ORFs.
- Longest ORF.
- Shortest ORF.

### 4.4 main.py

This module provides the command-line interface.

It uses Python's argparse module to accept an input FASTA file.

Execution workflow:
1. Accept the input file through `--input`.
2. Read FASTA records.
3. Analyze each valid sequence.
4. Display analysis results.
5. Generate TXT and CSV reports.

Example:

`python src/main.py --input data/test_sequences.fasta`

### 4.5 report_generator.py

This module generates text-based analysis reports.

The report includes sequence identification, original sequence, sequence length, nucleotide composition, GC content, and ORF details.

Default output:

`results/analysis_report.txt`

### 4.6 csv_report.py

This module generates a CSV summary.

It includes sequence ID, sequence type, sequence length, nucleotide counts, GC content, and total ORFs.

The T/U column represents thymine for DNA and uracil for RNA.

Default output:

`results/sequence_summary.csv`
## 5. Backend API

The backend is developed using FastAPI.

Main application file: `backend/api.py`

### Available Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Checks whether the API is running |
| GET | `/health` | Returns API health status |
| POST | `/api/analyze-fasta` | Accepts and analyzes uploaded sequence files |

### File Upload Processing

The analysis endpoint performs the following operations:

1. Receives the uploaded file.
2. Checks the filename and supported extension.
3. Rejects empty files.
4. Enforces a maximum upload size of 5 MB.
5. Identifies FASTA or GenBank format.
6. Parses records using Biopython.
7. Analyzes valid DNA and RNA sequences.
8. Returns results in JSON format.

Supported FASTA extensions:
`.fasta`, `.fa`, `.fna`, `.fas`, `.txt`

Supported GenBank extensions:
`.gb`, `.gbk`, `.gbff`, `.gbf`

Invalid sequence records are skipped. An error is returned if no valid sequences are found.

## 6. Frontend Workflow

The frontend uses HTML, CSS, and JavaScript.

Main JavaScript file: `frontend/script.js`

### Analysis Workflow

1. The user selects a sequence file.
2. JavaScript creates a FormData object.
3. The file is sent to the backend using an HTTP POST request.
4. FastAPI processes the uploaded file.
5. The backend returns JSON results.
6. JavaScript displays the analysis results.

### PDF Report Generation

The frontend generates a formatted HTML report containing:

- Total sequences.
- Total bases.
- Average GC content.
- Total ORFs.
- Individual sequence information.
- Nucleotide composition.
- Sequence transformations and translation.
- ORF details and statistics.

The browser's built-in `window.print()` function allows users to print or save the report as a PDF.

No separate PDF-generation library is used.

## 7. Bash Automation

The project includes:

`scripts/run_analysis.sh`

This Bash script provides a simple way to execute command-line analysis.

Example:

`./scripts/run_analysis.sh data/test_sequences.fasta`

The script checks whether an input filename has been provided and then executes the Python analysis module.

## 8. Dependencies

The project's Python dependencies are listed in `requirements.txt`.

| Package | Version |
|---|---|
| Biopython | 1.88 |
| NumPy | 2.5.3 |
| FastAPI | 0.143.0 |
| Uvicorn | 0.54.0 |
| python-multipart | 0.0.32 |

Install dependencies using:

`pip install -r requirements.txt`

Pytest is used for automated testing and should be installed separately if it is not already available.

## 9. Testing

The project uses Pytest for automated testing.

Test file: `tests/test_sequence_analysis.py`

The test suite contains 10 test cases covering:

1. DNA identification.
2. RNA identification.
3. Invalid sequence identification.
4. Empty sequence handling.
5. GC content calculation.
6. Empty sequence GC content.
7. Forward-strand ORF detection.
8. Reverse-strand ORF detection.
9. DNA sequence analysis.
10. ORF analysis through the main sequence analysis engine.

Run the tests using:

`python -m pytest`

The previously verified test run completed successfully with all 10 tests passing.
## 10. Known Limitations

1. Sequences containing only A, G, and C cannot be reliably distinguished as DNA or RNA based on nucleotide composition alone. The current implementation classifies these as DNA because DNA identification is checked first.

2. ORF detection uses standard start and stop codons only.

3. Only complete start-to-stop ORFs are reported. Partial ORFs are not included.

4. RNA ORF detection currently scans only the forward strand.

5. The command-line interface currently reads FASTA files. GenBank parsing is supported through the web backend.

6. The current implementation does not perform BLAST similarity searches or functional annotation.

7. The web application has a 5 MB file upload limit.

## 11. Future Improvements

Potential future developments include:

- NCBI database integration.
- Accession number-based sequence retrieval.
- BLAST sequence similarity searches.
- Protein physicochemical analysis.
- Motif identification.
- Codon usage analysis.
- Improved ORF detection methods.
- Sequence visualization.
- Docker-based deployment.
- Automated testing and continuous integration.

## 12. Conclusion

The DNA/RNA Sequence Analyzer combines Python programming, Biopython, FastAPI, web technologies, and Linux automation to provide a modular bioinformatics application.

It demonstrates practical implementation of nucleotide sequence processing, biological sequence analysis, ORF detection, API development, report generation, and software testing.

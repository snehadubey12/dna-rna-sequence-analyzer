# DNA/RNA Sequence Analyzer

A Python-based bioinformatics tool for analyzing DNA and RNA sequences from FASTA files.

## Features

- DNA and RNA sequence identification
- Nucleotide composition analysis
- GC-content calculation
- DNA complement and reverse complement
- DNA transcription to RNA
- DNA/RNA translation to protein
- Open Reading Frame (ORF) detection
- Forward and reverse-strand ORF analysis
- Reading-frame identification
- ORF coordinate conversion
- ORF statistics
- TXT and CSV report generation
- Multiple FASTA sequence processing
- Input validation and error handling
- Linux Bash automation
- Automated testing using pytest

## Technologies Used

- Python 3
- Biopython
- Linux / Bash
- pytest
- FASTA
- CSV

## Project Structure

dna-rna-sequence-analyzer/
├── src/
│   ├── __init__.py
│   ├── main.py
│   ├── sequence_io.py
│   ├── orf_analysis.py
│   ├── report_generator.py
│   └── csv_report.py
├── tests/
│   └── test_sequence_analysis.py
├── data/
│   ├── example.fasta
│   ├── test_sequences.fasta
│   ├── empty.fasta
│   └── invalid.fasta
├── results/
│   ├── analysis_report.txt
│   └── sequence_summary.csv
├── scripts/
│   └── run_analysis.sh
├── README.md
├── requirements.txt
└── .gitignore

## Installation

Create a virtual environment:

    python3 -m venv .venv
    source .venv/bin/activate

Install dependencies:

    pip install -r requirements.txt

## Usage

Run the analyzer:

    python src/main.py --input data/test_sequences.fasta

Or use the Bash script:

    ./scripts/run_analysis.sh data/test_sequences.fasta

## Example FASTA Input

    >dna_1
    ATGGCCATTGTA

    >dna_2
    ATGCGTACGATCG

    >rna_1
    AUGGCCAUGGCU

    >orf_test
    ATGAAATAG

## Example ORF Analysis

For the sequence ATGAAATAG:

- Type: DNA
- Length: 9 bp
- Start codon: ATG
- Stop codon: TAG
- Protein: MK*

## Testing

Run:

    python -m pytest

Current test suite: 10 tests passing.

## Future Improvements

- NCBI Entrez integration
- UniProt integration
- Accession-number based sequence retrieval
- BLAST integration
- Protein physicochemical analysis
- Motif detection
- Codon usage analysis
- Sequence visualization
- Web interface
- Docker support
- Continuous Integration (CI)

## Author

B.Tech Biotechnology student building bioinformatics projects using Python, Biopython, Linux, and computational biology tools.

#!/bin/bash

INPUT_FILE="$1"

if [ -z "$INPUT_FILE" ]; then
    echo "Usage: ./scripts/run_analysis.sh <fasta_file>"
    exit 1
fi

python -m src.main --input "$INPUT_FILE"

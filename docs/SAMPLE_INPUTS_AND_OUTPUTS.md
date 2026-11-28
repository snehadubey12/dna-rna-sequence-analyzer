# Sample Inputs and Outputs

## 1. Introduction

This document demonstrates the input formats and sample outputs of the DNA/RNA Sequence Analyzer.

The project accepts nucleotide sequences in FASTA format through its command-line interface and supports FASTA and GenBank uploads through its web interface.

The following examples demonstrate DNA identification, RNA identification, nucleotide composition, GC content calculation, protein translation, ORF detection, and report generation.

## 2. Sample Input File

**File:** `data/test_sequences.fasta`

The file contains five test sequences covering different analysis scenarios.
### 2.1 FASTA Sequences

```fasta
>dna_1
ATGGCCATTGTA

>dna_2
ATGCGTACGATCG

>rna_1
AUGGCCAUGGCU

>orf_test
ATGAAATAG

>reverse_orf_test
CTATTTCAT

4. Now press these keys on your keyboard:
   - `Ctrl + O`
   - `Enter`
   - `Ctrl + X`

**Remember:** Press these keys; don't type their names into the terminal.

Tell me when you're back at the terminal.
```
## 3. Sample Analysis Results

The analyzer processes each sequence and generates the following results.

### 3.1 DNA Analysis

**Sequence ID:** dna_1

- Type: DNA
- Length: 12 bp
- GC Content: 41.67%
- Protein Translation: MAIV
- Complete Codons: 4
- Remaining Bases: 0

### 3.2 DNA Analysis with Incomplete Codon

**Sequence ID:** dna_2

- Type: DNA
- Length: 13 bp
- GC Content: 53.85%
- Protein Translation: MRTI
- Complete Codons: 4
- Remaining Bases: 1

The final nucleotide is excluded from translation because it does not form a complete codon.

### 3.3 RNA Analysis

**Sequence ID:** rna_1

- Type: RNA
- Length: 12 bp
- GC Content: 58.33%
- Protein Translation: MAMA
- Complete Codons: 4
- Remaining Bases: 0

### 3.4 Forward-Strand ORF Detection

**Sequence ID:** orf_test

- Sequence: ATGAAATAG
- Strand: +
- Reading Frame: +1
- Start Position: 1
- End Position: 9
- Start Codon: ATG
- Stop Codon: TAG
- Protein: MK*

### 3.5 Reverse-Strand ORF Detection

**Sequence ID:** reverse_orf_test

- Original Sequence: CTATTTCAT
- Strand: -
- Reading Frame: -1
- Start Position: 1
- End Position: 9
- Start Codon: ATG
- Stop Codon: TAG
- Protein: MK*
## 4. Generated Output Reports

After successful analysis, the application generates two report files inside the `results/` directory.

### 4.1 Text Report

**File:** `results/analysis_report.txt`

The text report contains:

- Sequence ID and original nucleotide sequence.
- Sequence type and length.
- Nucleotide composition.
- GC content percentage.
- ORF detection results.
- ORF strand, reading frame, coordinates, and translated protein.

### 4.2 CSV Report

**File:** `results/sequence_summary.csv`

The CSV report provides a structured summary containing:

| Column | Description |
|---|---|
| Sequence ID | Identifier of the sequence |
| Type | DNA or RNA |
| Length | Sequence length |
| A, G, C | Nucleotide counts |
| T/U | Thymine or uracil count |
| GC Content (%) | GC percentage |
| Total ORFs | Number of detected ORFs |

### 4.3 Sample CSV Output

| Sequence ID | Type | Length | GC Content (%) | Total ORFs |
|---|---|---:|---:|---:|
| dna_1 | DNA | 12 | 41.67 | 0 |
| dna_2 | DNA | 13 | 53.85 | 0 |
| rna_1 | RNA | 12 | 58.33 | 0 |
| orf_test | DNA | 9 | 22.22 | 1 |
| reverse_orf_test | DNA | 9 | 22.22 | 1 |
## 5. Invalid Input Example

**File:** `data/invalid.fasta`

```fasta
>invalid_1
ATGCGTXYZ123
```

The analyzer identifies this sequence as invalid because it contains characters outside the accepted DNA and RNA nucleotide alphabets.

Invalid sequences are skipped during command-line analysis.

The web interface also validates uploaded files and reports an error when no valid sequences are found.

## 6. How to Generate the Sample Reports

Run the following command from the project directory:

```bash
python -m src.main --input data/test_sequences.fasta
```

Generated reports:

- results/analysis_report.txt
- results/sequence_summary.csv

## 7. Summary

The sample inputs and outputs demonstrate the major capabilities of the DNA/RNA Sequence Analyzer, including nucleotide identification, sequence analysis, protein translation, forward- and reverse-strand ORF detection, input validation, and automated report generation.

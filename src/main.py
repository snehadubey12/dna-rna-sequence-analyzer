from Bio.Seq import Seq
from src.sequence_io import read_fasta
from src.orf_analysis import find_orfs, calculate_orf_statistics
from src.report_generator import save_text_report
from src.csv_report import save_csv_report
import argparse


def identify_sequence(sequence):
    sequence = sequence.upper().replace(" ", "")

    dna_bases = set("ATGC")
    rna_bases = set("AUGC")

    if not sequence:
        return "Invalid"

    if all(base in dna_bases for base in sequence):
        return "DNA"

    elif all(base in rna_bases for base in sequence):
        return "RNA"

    else:
        return "Invalid"


def calculate_gc_content(sequence):
    sequence = sequence.upper().replace(" ", "")

    if not sequence:
        return 0.0

    gc_count = sequence.count("G") + sequence.count("C")

    return round((gc_count / len(sequence)) * 100, 2)


def analyze_sequence(sequence):
    sequence = sequence.upper().replace(" ", "")

    sequence_type = identify_sequence(sequence)

    print("\n===== DNA/RNA SEQUENCE ANALYZER =====")
    print("Sequence:", sequence)
    print("Type:", sequence_type)
    print("Length:", len(sequence))

    if sequence_type == "Invalid":
        print("\nError: Invalid DNA/RNA sequence.")
        return

    print("\nNucleotide Composition:")
    print("A:", sequence.count("A"))
    print("G:", sequence.count("G"))
    print("C:", sequence.count("C"))

    if sequence_type == "DNA":
        print("T:", sequence.count("T"))

    elif sequence_type == "RNA":
        print("U:", sequence.count("U"))

    gc_content = calculate_gc_content(sequence)

    print("GC Content:", gc_content, "%")

    if sequence_type == "DNA":
        dna = Seq(sequence)

        print("\nBiopython Analysis:")
        print("Complement:", dna.complement())
        print("Reverse Complement:", dna.reverse_complement())
        print("RNA:", dna.transcribe())

        complete_length = (len(dna) // 3) * 3
        complete_dna = dna[:complete_length]

        print("Complete Codons:", complete_length // 3)
        print("Remaining Bases:", len(dna) - complete_length)
        print("Protein:", complete_dna.translate())

    elif sequence_type == "RNA":
        rna = Seq(sequence)

        print("\nBiopython Analysis:")

        complete_length = (len(rna) // 3) * 3
        complete_rna = rna[:complete_length]

        print("Complete Codons:", complete_length // 3)
        print("Remaining Bases:", len(rna) - complete_length)
        print("Protein:", complete_rna.translate())


def main():

    parser = argparse.ArgumentParser(
        description="DNA/RNA Sequence Analyzer"
    )

    parser.add_argument(
        "--input",
        required=True,
        help="Input FASTA file"
    )

    args = parser.parse_args()

    try:
        records = read_fasta(args.input)

    except FileNotFoundError as error:
        print(f"\nError: {error}")
        return

    if not records:
        print("\nError: FASTA file contains no sequences.")
        return

    results = []

    for record in records:

        sequence = str(record.seq)

        print("\nProcessing:", record.id)

        sequence_type = identify_sequence(sequence)

        if sequence_type == "Invalid":
            print("\nError: Invalid DNA/RNA sequence.")
            print("Sequence ID:", record.id)
            continue

        result = {
            "id": record.id,
            "sequence": sequence,
            "type": sequence_type,
            "length": len(sequence),
            "gc_content": calculate_gc_content(sequence),
            "orfs": []
        }

        analyze_sequence(sequence)

        orfs = find_orfs(sequence)

        result["orfs"] = orfs

        print("\nORF Analysis:")

        if not orfs:
            print("No ORFs found.")

        else:
            statistics = calculate_orf_statistics(orfs)

            print("Total ORFs:", statistics["total_orfs"])

            print("\nORF Details:")

            for number, orf in enumerate(orfs, start=1):

                print(f"\nORF {number}:")
                print("Strand:", orf["strand"])
                print("Reading Frame:", orf["frame"])
                print("Start:", orf["start"])
                print("End:", orf["end"])
                print("Length:", orf["length"])
                print(
                    "Protein Length:",
                    len(orf["protein"].replace("*", ""))
                )
                print("Start Codon:", orf["sequence"][:3])
                print("Stop Codon:", orf["sequence"][-3:])
                print("Sequence:", orf["sequence"])
                print("Protein:", orf["protein"])

            longest = statistics["longest_orf"]
            shortest = statistics["shortest_orf"]

            print("\nORF Statistics:")
            print("Longest ORF:", longest["length"], "bp")
            print("Shortest ORF:", shortest["length"], "bp")

        results.append(result)

    if not results:
        print("\nNo valid sequences were available for analysis.")
        return

    save_text_report(
        results,
        "results/analysis_report.txt"
    )

    save_csv_report(
        results,
        "results/sequence_summary.csv"
    )

    print("\nReports generated successfully!")
    print("TXT report: results/analysis_report.txt")
    print("CSV report: results/sequence_summary.csv")


if __name__ == "__main__":
    main()

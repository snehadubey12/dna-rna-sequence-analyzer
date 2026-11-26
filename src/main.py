import argparse

from src.sequence_io import read_fasta
from src.sequence_analysis import analyze_sequence
from src.report_generator import save_text_report
from src.csv_report import save_csv_report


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

        result = analyze_sequence(sequence)

        if result["type"] == "Invalid":
            print("\nError: Invalid DNA/RNA sequence.")
            print("Sequence ID:", record.id)
            continue

        result["id"] = record.id

        print("\n===== DNA/RNA SEQUENCE ANALYZER =====")
        print("Sequence:", result["sequence"])
        print("Type:", result["type"])
        print("Length:", result["length"])

        print("\nNucleotide Composition:")

        for nucleotide, count in result["composition"].items():
            print(f"{nucleotide}: {count}")

        print("GC Content:", result["gc_content"], "%")

        print("\nBiopython Analysis:")

        if result["complement"] is not None:
            print("Complement:", result["complement"])
            print("Reverse Complement:", result["reverse_complement"])
            print("RNA:", result["rna"])

        print("Complete Codons:", result["complete_codons"])
        print("Remaining Bases:", result["remaining_bases"])
        print("Protein:", result["protein"])

        print("\nORF Analysis:")

        orfs = result["orfs"]
        statistics = result["orf_statistics"]

        if not orfs:
            print("No ORFs found.")
        else:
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
    print("TXT report:", "results/analysis_report.txt")
    print("CSV report:", "results/sequence_summary.csv")


if __name__ == "__main__":
    main()

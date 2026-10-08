def save_text_report(results, filename):
    with open(filename, "w") as file:

        file.write("DNA/RNA SEQUENCE ANALYZER REPORT\n")
        file.write("=" * 50 + "\n\n")

        for result in results:

            file.write(f"Sequence ID: {result['id']}\n")
            file.write(f"Sequence: {result['sequence']}\n")
            file.write(f"Type: {result['type']}\n")
            file.write(f"Length: {result['length']} bp\n")

            file.write("\nNucleotide Composition\n")
            file.write("-" * 25 + "\n")

            sequence = result["sequence"].upper()

            file.write(f"A: {sequence.count('A')}\n")
            file.write(f"G: {sequence.count('G')}\n")
            file.write(f"C: {sequence.count('C')}\n")

            if result["type"] == "DNA":
                file.write(f"T: {sequence.count('T')}\n")

            elif result["type"] == "RNA":
                file.write(f"U: {sequence.count('U')}\n")

            file.write(
                f"GC Content: {result['gc_content']}%\n"
            )

            file.write("\nORF ANALYSIS\n")
            file.write("-" * 25 + "\n")

            orfs = result["orfs"]

            if not orfs:
                file.write("No ORFs found.\n")

            else:
                file.write(
                    f"Total ORFs: {len(orfs)}\n\n"
                )

                for number, orf in enumerate(
                    orfs,
                    start=1
                ):

                    file.write(f"ORF {number}\n")
                    file.write(
                        f"Strand: {orf['strand']}\n"
                    )
                    file.write(
                        f"Reading Frame: {orf['frame']}\n"
                    )
                    file.write(
                        f"Start: {orf['start']}\n"
                    )
                    file.write(
                        f"End: {orf['end']}\n"
                    )
                    file.write(
                        f"Length: {orf['length']} bp\n"
                    )
                    file.write(
                        f"Start Codon: "
                        f"{orf['sequence'][:3]}\n"
                    )
                    file.write(
                        f"Stop Codon: "
                        f"{orf['sequence'][-3:]}\n"
                    )
                    file.write(
                        f"Protein: {orf['protein']}\n"
                    )

                    file.write("\n")

            file.write("=" * 50 + "\n\n")

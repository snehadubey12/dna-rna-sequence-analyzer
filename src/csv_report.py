import csv


def save_csv_report(results, filename):

    with open(filename, "w", newline="") as file:

        writer = csv.writer(file)

        writer.writerow([
            "Sequence ID",
            "Type",
            "Length",
            "A",
            "G",
            "C",
            "T/U",
            "GC Content (%)",
            "Total ORFs"
        ])

        for result in results:

            sequence = result["sequence"].upper()

            if result["type"] == "DNA":
                t_or_u = sequence.count("T")
            elif result["type"] == "RNA":
                t_or_u = sequence.count("U")
            else:
                t_or_u = 0

            writer.writerow([
                result["id"],
                result["type"],
                result["length"],
                sequence.count("A"),
                sequence.count("G"),
                sequence.count("C"),
                t_or_u,
                result["gc_content"],
                len(result["orfs"])
            ])



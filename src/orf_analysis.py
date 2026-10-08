from Bio.Seq import Seq


def find_orfs_in_strand(sequence, strand):
    if "U" in sequence:
        start_codon = "AUG"
        stop_codons = {"UAA", "UAG", "UGA"}
    else:
        start_codon = "ATG"
        stop_codons = {"TAA", "TAG", "TGA"}

    orfs = []

    for frame in range(3):

        i = frame

        while i <= len(sequence) - 3:

            codon = sequence[i:i + 3]

            if codon == start_codon:

                j = i + 3

                while j <= len(sequence) - 3:

                    stop_codon = sequence[j:j + 3]

                    if stop_codon in stop_codons:

                        orf_sequence = sequence[i:j + 3]

                        protein = Seq(orf_sequence).translate()

                        orfs.append({
                            "strand": strand,
                            "frame": frame + 1,
                            "start": i + 1,
                            "end": j + 3,
                            "length": len(orf_sequence),
                            "sequence": orf_sequence,
                            "protein": str(protein)
                        })

                        break

                    j += 3

            i += 3

    return orfs


def find_orfs(sequence):
    sequence = sequence.upper().replace(" ", "")

    orfs = []

    # Forward strand
    orfs.extend(find_orfs_in_strand(sequence, "+"))

    # Reverse complement for DNA only
    if "U" not in sequence:

        reverse_complement = str(
            Seq(sequence).reverse_complement()
        )

        reverse_orfs = find_orfs_in_strand(
            reverse_complement,
            "-"
        )

        for orf in reverse_orfs:

            old_start = orf["start"]
            old_end = orf["end"]

            # Convert reverse-complement coordinates
            # to original-sequence coordinates
            orf["start"] = len(sequence) - old_end + 1
            orf["end"] = len(sequence) - old_start + 1

            # Negative reading frame
            orf["frame"] = -orf["frame"]

        orfs.extend(reverse_orfs)

    return orfs

def calculate_orf_statistics(orfs):
    if not orfs:
        return {
            "total_orfs": 0,
            "longest_orf": None,
            "shortest_orf": None
        }

    longest_orf = max(
        orfs,
        key=lambda orf: orf["length"]
    )

    shortest_orf = min(
        orfs,
        key=lambda orf: orf["length"]
    )

    return {
        "total_orfs": len(orfs),
        "longest_orf": longest_orf,
        "shortest_orf": shortest_orf
    }

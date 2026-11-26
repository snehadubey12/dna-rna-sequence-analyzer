from Bio.Seq import Seq

from src.orf_analysis import (
    find_orfs,
    calculate_orf_statistics
)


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

    result = {
        "sequence": sequence,
        "type": sequence_type,
        "length": len(sequence),
        "gc_content": calculate_gc_content(sequence),
        "composition": {},
        "complement": None,
        "reverse_complement": None,
        "rna": None,
        "protein": None,
        "complete_codons": 0,
        "remaining_bases": 0,
        "orfs": [],
        "orf_statistics": {
            "total_orfs": 0,
            "longest_orf": None,
            "shortest_orf": None
        }
    }

    if sequence_type == "Invalid":
        return result

    result["composition"] = {
        "A": sequence.count("A"),
        "G": sequence.count("G"),
        "C": sequence.count("C")
    }

    if sequence_type == "DNA":

        result["composition"]["T"] = sequence.count("T")

        dna = Seq(sequence)

        result["complement"] = str(dna.complement())
        result["reverse_complement"] = str(
            dna.reverse_complement()
        )
        result["rna"] = str(dna.transcribe())

    elif sequence_type == "RNA":

        result["composition"]["U"] = sequence.count("U")

    seq = Seq(sequence)

    complete_length = (len(seq) // 3) * 3
    complete_seq = seq[:complete_length]

    result["complete_codons"] = complete_length // 3
    result["remaining_bases"] = len(seq) - complete_length
    result["protein"] = str(complete_seq.translate())

    # ORF analysis
    orfs = find_orfs(sequence)

    result["orfs"] = orfs
    result["orf_statistics"] = calculate_orf_statistics(orfs)

    return result

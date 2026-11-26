from src.sequence_analysis import (
    identify_sequence,
    calculate_gc_content,
    analyze_sequence
)

from src.orf_analysis import find_orfs


def test_dna_identification():
    assert identify_sequence("ATGGCC") == "DNA"


def test_rna_identification():
    assert identify_sequence("AUGGCC") == "RNA"


def test_invalid_sequence():
    assert identify_sequence("ATGXYZ") == "Invalid"


def test_empty_sequence():
    assert identify_sequence("") == "Invalid"


def test_gc_content():
    assert calculate_gc_content("ATGC") == 50.0
    assert calculate_gc_content("GGCC") == 100.0
    assert calculate_gc_content("ATAT") == 0.0


def test_empty_gc_content():
    assert calculate_gc_content("") == 0.0


def test_orf_detection():
    orfs = find_orfs("ATGAAATAG")

    assert len(orfs) == 1
    assert orfs[0]["strand"] == "+"
    assert orfs[0]["start"] == 1
    assert orfs[0]["end"] == 9
    assert orfs[0]["protein"] == "MK*"


def test_reverse_strand_orf_detection():
    orfs = find_orfs("CTATTTCAT")

    reverse_orfs = [
        orf for orf in orfs
        if orf["strand"] == "-"
    ]

    assert len(reverse_orfs) == 1
    assert reverse_orfs[0]["start"] == 1
    assert reverse_orfs[0]["end"] == 9
    assert reverse_orfs[0]["protein"] == "MK*"


def test_dna_analysis():
    result = analyze_sequence("ATGAAATAG")

    assert result["type"] == "DNA"
    assert result["length"] == 9
    assert result["gc_content"] == 22.22
    assert result["protein"] == "MK*"


def test_orf_analysis_in_sequence_engine():
    result = analyze_sequence("ATGAAATAG")

    assert result["orf_statistics"]["total_orfs"] == 1

    assert result["orfs"][0]["strand"] == "+"
    assert result["orfs"][0]["start"] == 1
    assert result["orfs"][0]["end"] == 9
    assert result["orfs"][0]["protein"] == "MK*"

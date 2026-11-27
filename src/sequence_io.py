from Bio import SeqIO
import os


def read_fasta(filename):

    if not os.path.exists(filename):
        raise FileNotFoundError(
            f"FASTA file not found: {filename}"
        )

    records = []

    for record in SeqIO.parse(filename, "fasta"):
        records.append(record)

    return records


def read_genbank(filename):

    if not os.path.exists(filename):
        raise FileNotFoundError(
            f"GenBank file not found: {filename}"
        )

    records = []

    for record in SeqIO.parse(filename, "genbank"):
        records.append(record)

    return records
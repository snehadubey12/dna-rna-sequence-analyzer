// ======================================
// HELPER FUNCTION
// ======================================

function escapeHTML(value) {
    return String(value ?? "Not available").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );
}

// ======================================
// GET STORED ANALYSIS DATA
// ======================================

const sequenceTitle = document.getElementById("sequenceTitle");
const orfSummary = document.getElementById("orfSummary");

const allOrfsContainer =
    document.getElementById("allOrfsContainer");

const params = new URLSearchParams(window.location.search);

const sequenceIndex = Number(
    params.get("sequenceIndex")
);

const storedData = sessionStorage.getItem("orfAnalysisData");

if (!storedData) {

    allOrfsContainer.textContent =
        "No analysis data found. Please return to the analyzer and analyze your sequence again.";

} else {

    try {

        const analysisData = JSON.parse(storedData);

        if (
            !analysisData.results ||
            !analysisData.results[sequenceIndex]
        ) {
            throw new Error("Sequence information not found.");
        }

        const result = analysisData.results[sequenceIndex];

        displayAllORFs(result);

    } catch (error) {

        allOrfsContainer.textContent =
            "Unable to load ORF information: " + error.message;
    }
}

// ======================================
// EXPANDABLE NUCLEOTIDE SEQUENCE
// ======================================

function createExpandableSequence(sequence) {

    const cell = document.createElement("td");

    cell.className = "orf-sequence-cell";

    const fullSequence = String(
        sequence || "Not available"
    );

    const charactersPerLine = 50;
    const previewLineCount = 2;

    const sequenceLines = fullSequence.match(
        new RegExp(`.{1,${charactersPerLine}}`, "g")
    ) || [];

    const previewSequence = sequenceLines
        .slice(0, previewLineCount)
        .join("\n");

    const sequenceDisplay = document.createElement("div");

    sequenceDisplay.style.fontFamily = "monospace";
    sequenceDisplay.style.fontSize = "12px";
    sequenceDisplay.style.whiteSpace = "pre-wrap";
    sequenceDisplay.style.overflowWrap = "anywhere";
    sequenceDisplay.style.lineHeight = "1.5";

    sequenceDisplay.textContent = previewSequence;

    cell.appendChild(sequenceDisplay);

    if (sequenceLines.length > previewLineCount) {

        const toggleButton = document.createElement("button");

        toggleButton.type = "button";
        toggleButton.textContent = "Show More";

        toggleButton.className = "orf-sequence-toggle";

        toggleButton.style.marginTop = "8px";
        toggleButton.style.padding = "5px 10px";
        toggleButton.style.fontSize = "12px";

        let expanded = false;

        toggleButton.addEventListener("click", function () {

            expanded = !expanded;

            if (expanded) {

                sequenceDisplay.textContent =
                    sequenceLines.join("\n");

                toggleButton.textContent = "Show Less";

            } else {

                sequenceDisplay.textContent =
                    previewSequence;

                toggleButton.textContent = "Show More";
            }
        });

        cell.appendChild(toggleButton);
    }

    return cell;
}

// ======================================
// DISPLAY ALL ORFs
// ======================================

function displayAllORFs(result) {

    const orfs = [...(result.orfs || [])].sort(
        (a, b) => Number(b.length) - Number(a.length)
    );

    sequenceTitle.textContent =
        `Sequence: ${result.id}`;

    orfSummary.textContent =
        `Sequence Type: ${result.type} | ` +
        `Sequence Length: ${result.length} bp | ` +
        `Total ORFs Found: ${orfs.length}`;

    allOrfsContainer.innerHTML = "";

    if (orfs.length === 0) {

        allOrfsContainer.textContent =
            "No ORFs were detected in this sequence.";

        return;
    }

    const heading = document.createElement("h3");

    heading.textContent = "Complete ORF Results";

    heading.style.color = "#76583f";
    heading.style.marginBottom = "15px";

    allOrfsContainer.appendChild(heading);

    const tableContainer = document.createElement("div");

    tableContainer.className = "orf-table-container";

    const table = document.createElement("table");

    table.className = "orf-table";

    const headers = [
        "ORF",
        "Strand",
        "Frame",
        "Start",
        "End",
        "Length",
        "Nucleotide Sequence",
        "Protein Sequence"
    ];

    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");

    headers.forEach(header => {

        const th = document.createElement("th");

        th.textContent = header;

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    orfs.forEach((orf, index) => {

        const row = document.createElement("tr");

        const values = [
            `ORF ${index + 1}`,
            orf.strand,
            orf.frame,
            orf.start,
            orf.end,
            `${orf.length} bp`
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "Not available";

            row.appendChild(cell);
        });

        // Expandable nucleotide sequence
        row.appendChild(
            createExpandableSequence(orf.sequence)
        );

        // Protein sequence
        const proteinCell = document.createElement("td");

        proteinCell.className = "orf-sequence-cell";

        proteinCell.textContent =
            orf.protein ?? "Not available";

        proteinCell.style.fontFamily = "monospace";
        proteinCell.style.fontSize = "12px";
        proteinCell.style.overflowWrap = "anywhere";

        row.appendChild(proteinCell);

        tbody.appendChild(row);
    });

    table.appendChild(tbody);

    tableContainer.appendChild(table);

    allOrfsContainer.appendChild(tableContainer);
}
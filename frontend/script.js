const analyzeButton = document.getElementById("analyzeButton");
const fastaFile = document.getElementById("fastaFile");
const resultsDiv = document.getElementById("results");

let latestAnalysisData = null;

const API_URL =
    "https://dna-rna-sequence-analyzer-2vul.onrender.com/api/analyze-fasta";

// ======================================
// HELPER FUNCTIONS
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

function createResultCard(title, content) {
    const card = document.createElement("div");
    card.className = "result-card";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const body = document.createElement("div");
    body.className = "result-content";
    body.textContent = content ?? "Not available";

    card.appendChild(heading);
    card.appendChild(body);

    return card;
}

// ======================================
// SEQUENCE CARDS WITH SHOW MORE / LESS
// ======================================

function createSequenceCard(title, sequence) {
    const card = document.createElement("div");
    card.className = "result-card sequence-card";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const value = document.createElement("div");
    value.className = "sequence-value";

    value.style.whiteSpace = "pre-wrap";
    value.style.overflowWrap = "anywhere";
    value.style.fontFamily = "monospace";
    value.style.lineHeight = "1.6";

    const fullSequence = String(sequence || "");

    const charactersPerLine = 60;
    const previewLineCount = 3;

    const sequenceLines = fullSequence.match(
        new RegExp(`.{1,${charactersPerLine}}`, "g")
    ) || [];

    const previewSequence = sequenceLines
        .slice(0, previewLineCount)
        .join("\n");

    value.textContent = fullSequence
        ? previewSequence
        : "Not available";

    card.appendChild(heading);
    card.appendChild(value);

    if (sequenceLines.length > previewLineCount) {
        const toggleButton = document.createElement("button");

        toggleButton.type = "button";
        toggleButton.className = "sequence-toggle-button";
        toggleButton.textContent = "Show More";
        toggleButton.style.marginTop = "12px";

        let expanded = false;

        toggleButton.addEventListener("click", function () {
            expanded = !expanded;

            if (expanded) {
                value.textContent = sequenceLines.join("\n");
                toggleButton.textContent = "Show Less";
            } else {
                value.textContent = previewSequence;
                toggleButton.textContent = "Show More";
            }
        });

        card.appendChild(toggleButton);
    }

    return card;
}

// ======================================
// EXPANDABLE ORF NUCLEOTIDE SEQUENCE
// ======================================

function createExpandableORFSequence(sequence) {
    const cell = document.createElement("td");

    const fullSequence = String(sequence || "Not available");

    const charactersPerLine = 50;
    const previewLineCount = 2;

    const sequenceLines = fullSequence.match(
        new RegExp(`.{1,${charactersPerLine}}`, "g")
    ) || [];

    const previewSequence = sequenceLines
        .slice(0, previewLineCount)
        .join("\n");

    const sequenceDisplay = document.createElement("div");

    sequenceDisplay.className = "orf-sequence-preview";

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
        toggleButton.className = "orf-sequence-toggle";
        toggleButton.textContent = "Show More";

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
                sequenceDisplay.textContent = previewSequence;

                toggleButton.textContent = "Show More";
            }
        });

        cell.appendChild(toggleButton);
    }

    return cell;
}

// ======================================
// DASHBOARD OVERVIEW
// ======================================

function createDashboardOverview(data) {
    const results = data.results;

    const totalSequences = results.length;

    const totalBases = results.reduce(
        (sum, result) => sum + result.length, 0
    );

    const averageGC = results.length
        ? (
            results.reduce(
                (sum, result) => sum + Number(result.gc_content || 0), 0
            ) / results.length
        ).toFixed(2)
        : "0.00";

    const totalORFs = results.reduce(
        (sum, result) => sum + (result.orfs || []).length, 0
    );

    const dashboard = document.createElement("div");
    dashboard.className = "dashboard-overview";

    const heading = document.createElement("h2");
    heading.textContent = "Analysis Overview";

    const subtitle = document.createElement("p");
    subtitle.textContent = "Summary of your sequence analysis";

    const grid = document.createElement("div");
    grid.className = "dashboard-grid";

    const statistics = [
        { label: "Total Sequences", value: totalSequences, icon: "🧬" },
        { label: "Total Bases", value: totalBases.toLocaleString(), icon: "🔬" },
        { label: "Average GC Content", value: averageGC + "%", icon: "📊" },
        { label: "Total ORFs", value: totalORFs, icon: "🧪" }
    ];

    statistics.forEach(stat => {
        const card = document.createElement("div");
        card.className = "dashboard-card";

        const icon = document.createElement("div");
        icon.className = "dashboard-icon";
        icon.textContent = stat.icon;

        const label = document.createElement("p");
        label.textContent = stat.label;

        const value = document.createElement("h3");
        value.textContent = stat.value;

        card.appendChild(icon);
        card.appendChild(label);
        card.appendChild(value);

        grid.appendChild(card);
    });

    dashboard.appendChild(heading);
    dashboard.appendChild(subtitle);
    dashboard.appendChild(grid);

    return dashboard;
}

// ======================================
// GC CONTENT VISUALIZATION
// ======================================

function createGCVisualization(gcContent) {
    const container = document.createElement("div");
    container.className = "visual-card";

    const heading = document.createElement("h3");
    heading.textContent = "GC Content";

    const percentage = document.createElement("p");
    percentage.className = "visual-number";
    percentage.textContent = `${gcContent}%`;

    const track = document.createElement("div");
    track.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill";

    fill.style.width =
        `${Math.max(0, Math.min(100, Number(gcContent) || 0))}%`;

    track.appendChild(fill);

    const explanation = document.createElement("p");
    explanation.textContent =
        "Percentage of Guanine and Cytosine bases.";

    container.appendChild(heading);
    container.appendChild(percentage);
    container.appendChild(track);
    container.appendChild(explanation);

    return container;
}

// ======================================
// NUCLEOTIDE COMPOSITION
// ======================================

function createCompositionChart(composition) {
    const container = document.createElement("div");
    container.className = "visual-card composition-chart";

    const heading = document.createElement("h3");
    heading.textContent = "Nucleotide Composition";

    container.appendChild(heading);

    const total = Object.values(composition)
        .reduce((sum, value) => sum + Number(value), 0);

    Object.entries(composition).forEach(([base, count]) => {
        const row = document.createElement("div");
        row.className = "base-row";

        const label = document.createElement("span");
        label.className = "base-label";
        label.textContent = base;

        const track = document.createElement("div");
        track.className = "base-track";

        const fill = document.createElement("div");
        fill.className = "base-fill";

        const percentage = total > 0
            ? (count / total) * 100
            : 0;

        fill.style.width = `${percentage}%`;

        track.appendChild(fill);

        const value = document.createElement("span");
        value.className = "base-count";
        value.textContent =
            `${count} (${percentage.toFixed(1)}%)`;

        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(value);

        container.appendChild(row);
    });

    return container;
}

// ======================================
// ORF SORTING
// ======================================

function sortORFsByLength(orfs) {
    return [...(orfs || [])].sort(
        (a, b) => Number(b.length) - Number(a.length)
    );
}

// ======================================
// ORF RESULTS TABLE
// ======================================

function createORFTable(orfs, sequenceIndex) {
    const container = document.createElement("div");
    container.className = "orf-table-container";

    const heading = document.createElement("h3");
    heading.textContent = "Top 5 Longest ORFs";

    container.appendChild(heading);

    if (!orfs || orfs.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No ORFs found.";

        container.appendChild(message);
        return container;
    }

    const sortedORFs = sortORFsByLength(orfs);
    const topFiveORFs = sortedORFs.slice(0, 5);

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
        "Protein"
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

    topFiveORFs.forEach((orf, index) => {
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
            createExpandableORFSequence(orf.sequence)
        );

        // Protein sequence
        const proteinCell = document.createElement("td");
        proteinCell.textContent = orf.protein ?? "Not available";
        proteinCell.style.fontFamily = "monospace";
        proteinCell.style.fontSize = "12px";
        proteinCell.style.overflowWrap = "anywhere";

        row.appendChild(proteinCell);

        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    container.appendChild(table);

    // VIEW ALL ORFs BUTTON

    if (sortedORFs.length > 5) {
        const viewAllButton = document.createElement("button");

        viewAllButton.textContent =
            `View All ORFs (${sortedORFs.length})`;

        viewAllButton.style.marginTop = "20px";

        viewAllButton.addEventListener("click", function () {
            try {
                sessionStorage.setItem(
                    "orfAnalysisData",
                    JSON.stringify(latestAnalysisData)
                );

                window.location.href =
                    `all_orfs.html?sequenceIndex=${sequenceIndex}`;

            } catch (error) {
                alert("Unable to open all ORFs. Please try again.");
            }
        });

        container.appendChild(viewAllButton);

    } else {
        const message = document.createElement("p");
        message.textContent = "All detected ORFs are shown.";
        message.style.marginTop = "15px";

        container.appendChild(message);
    }

    return container;
}

// ======================================
// PDF REPORT GENERATOR
// ======================================

function downloadPDFReport(data) {
    if (!data || !data.results || data.results.length === 0) {
        alert("Please analyze a FASTA file first.");
        return;
    }

    const results = data.results;

    const totalSequences = results.length;

    const totalBases = results.reduce(
        (sum, result) => sum + result.length, 0
    );

    const averageGC = (
        results.reduce(
            (sum, result) => sum + Number(result.gc_content || 0), 0
        ) / totalSequences
    ).toFixed(2);

    const totalORFs = results.reduce(
        (sum, result) => sum + (result.orfs || []).length, 0
    );

    const reportWindow = window.open("", "_blank");

    if (!reportWindow) {
        alert("Please allow pop-ups for this website to generate your report.");
        return;
    }

    const reportDate = new Date().toLocaleString();

    let reportHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>DNA RNA Sequence Analysis Report</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    margin: 35px;
                    color: #30251f;
                    line-height: 1.6;
                }

                .header {
                    background: #554438;
                    color: white;
                    padding: 25px;
                    text-align: center;
                    border-radius: 10px;
                }

                .header h1 {
                    margin: 0;
                    font-size: 25px;
                }

                .header p {
                    margin-bottom: 0;
                }

                h2 {
                    color: #76583f;
                    border-bottom: 2px solid #e9e1d9;
                    padding-bottom: 8px;
                    margin-top: 30px;
                }

                h3 {
                    color: #76583f;
                    margin-top: 20px;
                }

                .date {
                    text-align: right;
                    color: #777;
                    font-size: 12px;
                    margin-top: 15px;
                }

                .summary {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 10px;
                    margin-top: 20px;
                }

                .summary-card {
                    background: #f6f2ed;
                    padding: 15px;
                    border-radius: 8px;
                    border: 1px solid #e9e1d9;
                }

                .summary-card strong {
                    display: block;
                    font-size: 20px;
                    margin-top: 5px;
                }

                .detail {
                    background: #faf9f7;
                    padding: 12px;
                    margin: 8px 0;
                    border-radius: 6px;
                    overflow-wrap: anywhere;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 12px;
                    font-size: 12px;
                }

                th {
                    background: #554438;
                    color: white;
                    padding: 10px;
                }

                td {
                    border: 1px solid #e9e1d9;
                    padding: 9px;
                    overflow-wrap: anywhere;
                }

                tr:nth-child(even) {
                    background: #f6f2ed;
                }

                .sequence {
                    background: #f6f2ed;
                    padding: 12px;
                    border-radius: 6px;
                    font-family: monospace;
                    overflow-wrap: anywhere;
                    word-break: break-word;
                }

                .footer {
                    margin-top: 35px;
                    padding-top: 15px;
                    border-top: 1px solid #ddd;
                    text-align: center;
                    color: #777;
                    font-size: 12px;
                }

                .print-button {
                    background: #76583f;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 6px;
                    cursor: pointer;
                    margin-bottom: 20px;
                }

                @media print {
                    body {
                        margin: 15px;
                    }

                    .print-button {
                        display: none;
                    }

                    .header {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }

                    th, .summary-card {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }

                    table, tr, .detail {
                        break-inside: avoid;
                    }
                }

                @media screen and (max-width: 650px) {
                    .summary {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
            </style>
        </head>

        <body>

            <button class="print-button"
                onclick="window.print()">
                Download / Save as PDF
            </button>

            <div class="header">
                <h1>DNA/RNA Sequence Analyzer</h1>
                <p>Bioinformatics Sequence Analysis Report</p>
            </div>

            <p class="date">
                Report Generated: ${escapeHTML(reportDate)}
            </p>

            <h2>1. Analysis Overview</h2>

            <div class="summary">

                <div class="summary-card">
                    Total Sequences
                    <strong>${totalSequences}</strong>
                </div>

                <div class="summary-card">
                    Total Bases
                    <strong>${totalBases}</strong>
                </div>

                <div class="summary-card">
                    Average GC Content
                    <strong>${averageGC}%</strong>
                </div>

                <div class="summary-card">
                    Total ORFs
                    <strong>${totalORFs}</strong>
                </div>

            </div>
    `;

    results.forEach((result, index) => {

        const compositionRows = Object.entries(
            result.composition || {}
        ).map(([base, count]) => `
            <tr>
                <td>${escapeHTML(base)}</td>
                <td>${escapeHTML(count)}</td>
            </tr>
        `).join("");

        const orfRows = (result.orfs || []).map(
            (orf, orfIndex) => `
                <tr>
                    <td>ORF ${orfIndex + 1}</td>
                    <td>${escapeHTML(orf.strand)}</td>
                    <td>${escapeHTML(orf.frame)}</td>
                    <td>${escapeHTML(orf.start)}</td>
                    <td>${escapeHTML(orf.end)}</td>
                    <td>${escapeHTML(orf.length)} bp</td>
                    <td>${escapeHTML(orf.protein)}</td>
                </tr>
            `
        ).join("");

        const stats = result.orf_statistics || {};

        reportHTML += `
            <h2>2.${index + 1} Sequence ${index + 1}</h2>

            <div class="detail">
                <strong>Sequence ID:</strong>
                ${escapeHTML(result.id)}
            </div>

            <div class="detail">
                <strong>Sequence Type:</strong>
                ${escapeHTML(result.type)}
            </div>

            <div class="detail">
                <strong>Sequence Length:</strong>
                ${escapeHTML(result.length)} bases
            </div>

            <div class="detail">
                <strong>GC Content:</strong>
                ${escapeHTML(result.gc_content)}%
            </div>

            <h3>Nucleotide Composition</h3>

            <table>
                <tr>
                    <th>Nucleotide</th>
                    <th>Count</th>
                </tr>
                ${compositionRows}
            </table>

            <h3>Sequence Information</h3>

            <p><strong>Original Sequence</strong></p>
            <div class="sequence">
                ${escapeHTML(result.sequence)}
            </div>

            <p><strong>Complement</strong></p>
            <div class="sequence">
                ${escapeHTML(result.complement)}
            </div>

            <p><strong>Reverse Complement</strong></p>
            <div class="sequence">
                ${escapeHTML(result.reverse_complement)}
            </div>

            <p><strong>RNA Transcription</strong></p>
            <div class="sequence">
                ${escapeHTML(result.rna)}
            </div>

            <p><strong>Protein Translation</strong></p>
            <div class="sequence">
                ${escapeHTML(result.protein)}
            </div>

            <div class="detail">
                <strong>Complete Codons:</strong>
                ${escapeHTML(result.complete_codons)}
            </div>

            <div class="detail">
                <strong>Remaining Bases:</strong>
                ${escapeHTML(result.remaining_bases)}
            </div>

            <h3>Open Reading Frame Analysis</h3>

            <p>
                Total ORFs Found:
                ${(result.orfs || []).length}
            </p>

            <table>
                <tr>
                    <th>ORF</th>
                    <th>Strand</th>
                    <th>Frame</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Length</th>
                    <th>Protein</th>
                </tr>

                ${orfRows || `
                    <tr>
                        <td colspan="7">No ORFs found.</td>
                    </tr>
                `}
            </table>

            <h3>ORF Statistics</h3>

            <div class="detail">
                Total ORFs: ${escapeHTML(stats.total_orfs ?? 0)}
                <br>
                Longest ORF:
                ${escapeHTML(stats.longest_orf?.length ?? "N/A")} bp
                <br>
                Shortest ORF:
                ${escapeHTML(stats.shortest_orf?.length ?? "N/A")} bp
            </div>
        `;
    });

    reportHTML += `
            <div class="footer">
                Generated using DNA/RNA Sequence Analyzer.
                <br>
                Bioinformatics Analysis Report
            </div>

        </body>
        </html>
    `;

    reportWindow.document.open();
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();
}

// ======================================
// DISPLAY COMPLETE RESULTS
// ======================================

function displayResults(data) {
    resultsDiv.innerHTML = "";

    latestAnalysisData = data;

    const success = document.createElement("h2");
    success.textContent = "Analysis Completed Successfully!";
    resultsDiv.appendChild(success);

    const total = document.createElement("p");
    total.textContent =
        `Total Sequences Analyzed: ${data.total_sequences}`;

    resultsDiv.appendChild(total);

    const downloadButton = document.createElement("button");

    downloadButton.textContent = "⬇ Download PDF Report";
    downloadButton.className = "download-report-button";

    downloadButton.addEventListener("click", function () {
        downloadPDFReport(latestAnalysisData);
    });

    resultsDiv.appendChild(downloadButton);

    resultsDiv.appendChild(createDashboardOverview(data));

    data.results.forEach((result, index) => {

        const section = document.createElement("section");
        section.className = "sequence-result";

        const title = document.createElement("h2");
        title.textContent =
            `Sequence ${index + 1}: ${result.id}`;

        section.appendChild(title);

        section.appendChild(createResultCard(
            "Sequence Type",
            result.type
        ));

        section.appendChild(createResultCard(
            "Sequence Length",
            `${result.length} bases`
        ));

        section.appendChild(createResultCard(
            "GC Content",
            `${result.gc_content}%`
        ));

        section.appendChild(
            createGCVisualization(result.gc_content)
        );

        section.appendChild(
            createCompositionChart(result.composition || {})
        );

        const sequenceHeading = document.createElement("h3");
        sequenceHeading.textContent = "Sequence Analysis";

        section.appendChild(sequenceHeading);

        // Original Sequence remains hidden on the main page.
        // It is still included in the PDF report.

        section.appendChild(createSequenceCard(
            "Complement",
            result.complement
        ));

        section.appendChild(createSequenceCard(
            "Reverse Complement",
            result.reverse_complement
        ));

        section.appendChild(createSequenceCard(
            "RNA Transcription",
            result.rna
        ));

        section.appendChild(createSequenceCard(
            "Protein Translation",
            result.protein
        ));

        section.appendChild(createResultCard(
            "Complete Codons",
            result.complete_codons
        ));

        section.appendChild(createResultCard(
            "Remaining Bases",
            result.remaining_bases
        ));

        const orfs = result.orfs || [];

        const orfHeading = document.createElement("h3");
        orfHeading.textContent = "Open Reading Frame Analysis";

        section.appendChild(orfHeading);

        section.appendChild(createResultCard(
            "Total ORFs Found",
            orfs.length
        ));

        section.appendChild(
            createORFTable(orfs, index)
        );

        if (result.orf_statistics) {
            const stats = result.orf_statistics;

            section.appendChild(createResultCard(
                "ORF Statistics",
                `Total ORFs: ${stats.total_orfs} | ` +
                `Longest ORF: ${stats.longest_orf?.length ?? "N/A"} bp | ` +
                `Shortest ORF: ${stats.shortest_orf?.length ?? "N/A"} bp`
            ));
        }

        resultsDiv.appendChild(section);
    });
}

// ======================================
// FASTA UPLOAD AND ANALYSIS
// ======================================

analyzeButton.addEventListener("click", async function () {

    const file = fastaFile.files[0];

    if (!file) {
        resultsDiv.textContent =
            "Please select a sequence file first.";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    resultsDiv.textContent = "Analyzing your sequences...";
    analyzeButton.disabled = true;

    try {

        const response = await fetch(
            API_URL,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Analysis failed."
            );
        }

        displayResults(data);

    } catch (error) {

        resultsDiv.textContent =
            "Error: " + error.message;

    } finally {

        analyzeButton.disabled = false;
    }
});
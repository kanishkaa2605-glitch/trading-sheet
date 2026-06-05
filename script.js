const tbody = document.getElementById("sheetBody");
const monthPicker = document.getElementById("monthPicker");
const monthTitle = document.getElementById("monthTitle");
const monthPanel = document.getElementById("monthPanel");
const manualMonth = document.getElementById("manualMonth");
const manualYear = document.getElementById("manualYear");
const STORAGE_KEY = "tradingBalanceSheetData";

const columns = [
    { label: "Date", selector: ".date" },
    { label: "Day", selector: ".day" },
    { label: "Daily Balance", selector: ".dailyBalance" },
    { label: "Lot", selector: ".lot" },
    { label: "Pay In", selector: ".payIn" },
    { label: "Pay Out", selector: ".payOut" },
    { label: "Profit", selector: ".profit" },
    { label: "Loss", selector: ".loss" },
    { label: "Total Balance", selector: ".totalBalance" }
];

const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

function getDay(dateString) {
    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    return days[new Date(dateString).getDay()];
}

function getSavedSheets() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
}

function setSavedSheets(sheets) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sheets));
}

function getCurrentMonthKey() {
    return monthPicker.value;
}

function updateMonthControls() {
    const monthValue = getCurrentMonthKey();

    if (!monthValue) {
        monthTitle.textContent = "";
        return;
    }

    const [year, month] = monthValue.split("-");
    monthTitle.textContent = `${monthNames[Number(month) - 1]} ${year}`;
    manualMonth.value = month;
    manualYear.value = year;
}

function toggleMonthPanel() {
    monthPanel.classList.toggle("show");
}

function applyManualMonth() {
    const year = manualYear.value;
    const month = manualMonth.value;

    if (!year || year.length !== 4) {
        alert("Enter a valid year");
        return;
    }

    monthPicker.value = `${year}-${month}`;
    monthPanel.classList.remove("show");
    generateMonth();
}

function collectRows() {
    return Array.from(document.querySelectorAll("#sheetBody tr")).map(row => {
        const rowData = {};

        columns.forEach(column => {
            rowData[column.selector.replace(".", "")] =
                row.querySelector(column.selector).value;
        });

        return rowData;
    });
}

function getTableData() {
    return collectRows().map(row => ({
        "Date": row.date,
        "Day": row.day,
        "Daily Balance": row.dailyBalance,
        "Lot": row.lot,
        "Pay In": row.payIn,
        "Pay Out": row.payOut,
        "Profit": row.profit,
        "Loss": row.loss,
        "Total Balance": row.totalBalance
    }));
}

function restoreRows(rows) {
    rows.forEach((rowData, index) => {
        const row = tbody.children[index];

        if (!row) {
            return;
        }

        columns.forEach(column => {
            const key = column.selector.replace(".", "");
            const input = row.querySelector(column.selector);

            if (rowData[key] !== undefined) {
                input.value = rowData[key];
            }
        });
    });
}

function generateMonth() {
    const monthValue = getCurrentMonthKey();

    if (!monthValue) {
        alert("Select a month");
        return;
    }

    tbody.innerHTML = "";

    const [year, month] = monthValue.split("-");
    const daysInMonth = new Date(year, month, 0).getDate();
    let previousTotal = 0;

    for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${month}-${String(day).padStart(2, "0")}`;
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <input type="date" class="date" value="${date}">
            </td>

            <td>
                <input type="text"
                       class="day"
                       value="${getDay(date)}"
                       readonly>
            </td>

            <td>
                <input type="number"
                       class="dailyBalance"
                       value="${previousTotal}">
            </td>

            <td>
                <input type="number" class="lot">
            </td>

            <td>
                <input type="number" class="payIn green-column" value="0">
            </td>

            <td>
                <input type="number" class="payOut red-column" value="0">
            </td>

            <td>
                <input type="number" class="profit green-column" value="0">
            </td>

            <td>
                <input type="number" class="loss red-column" value="0">
            </td>

            <td>
                <input type="number"
                       class="totalBalance"
                       value="${previousTotal}"
                       readonly>
            </td>
        `;

        tbody.appendChild(tr);
    }

    const savedRows = getSavedSheets()[monthValue];

    if (savedRows) {
        restoreRows(savedRows);
    }

    updateMonthControls();
    addEvents();
}

function calculateAllRows() {
    const rows = document.querySelectorAll("#sheetBody tr");

    rows.forEach((row, index) => {
        if (index > 0) {
            const previousTotal =
                parseFloat(
                    rows[index - 1]
                    .querySelector(".totalBalance")
                    .value
                ) || 0;

            row.querySelector(".dailyBalance").value =
                previousTotal.toFixed(2);
        }

        const dailyBalance =
            parseFloat(
                row.querySelector(".dailyBalance").value
            ) || 0;

        const payIn =
            parseFloat(
                row.querySelector(".payIn").value
            ) || 0;

        const profit =
            parseFloat(
                row.querySelector(".profit").value
            ) || 0;

        const loss =
            parseFloat(
                row.querySelector(".loss").value
            ) || 0;

        const payOut =
            parseFloat(
                row.querySelector(".payOut").value
            ) || 0;

        const total =
            dailyBalance +
            payIn +
            profit -
            loss -
            payOut;

        row.querySelector(".totalBalance").value =
            total.toFixed(2);
    });
}

function saveSheet(showMessage = true) {
    const monthValue = getCurrentMonthKey();

    if (!monthValue) {
        return;
    }

    const sheets = getSavedSheets();
    sheets[monthValue] = collectRows();
    setSavedSheets(sheets);

    if (showMessage) {
        alert("Sheet data saved in this webpage/browser.");
    }
}

function addEvents() {
    document.querySelectorAll("#sheetBody input").forEach(input => {
        input.addEventListener("input", () => {
            calculateAllRows();
            saveSheet(false);
        });

        input.addEventListener("change", function() {
            if (this.classList.contains("date")) {
                const row = this.closest("tr");
                row.querySelector(".day").value = getDay(this.value);
            }

            calculateAllRows();
            saveSheet(false);
        });
    });

    calculateAllRows();
    saveSheet(false);
}

function downloadFile(fileName, mimeType, content) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
        URL.revokeObjectURL(url);
        link.remove();
    }, 100);
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function escapeXml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function exportToExcel() {
    saveSheet(false);

    const rows = getTableData();
    const worksheetRows = [
        `<Row>${columns.map(column => (
            `<Cell ss:StyleID="header"><Data ss:Type="String">${escapeXml(column.label)}</Data></Cell>`
        )).join("")}</Row>`,
        ...rows.map(row => (
            `<Row>${columns.map(column => {
                const value = row[column.label];
                const numericValue = Number(value);
                const isNumber = value !== "" && !Number.isNaN(numericValue);
                let styleId = "cell";

                if (column.label === "Pay In" || column.label === "Profit") {
                    styleId = "greenCell";
                }

                if (column.label === "Pay Out" || column.label === "Loss") {
                    styleId = "redCell";
                }

                return `
                    <Cell ss:StyleID="${styleId}">
                        <Data ss:Type="${isNumber ? "Number" : "String"}">${escapeXml(value)}</Data>
                    </Cell>
                `;
            }).join("")}</Row>`
        ))
    ].join("");

    const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook
    xmlns="urn:schemas-microsoft-com:office:spreadsheet"
    xmlns:o="urn:schemas-microsoft-com:office:office"
    xmlns:x="urn:schemas-microsoft-com:office:excel"
    xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
    <Styles>
        <Style ss:ID="header">
            <Font ss:Bold="1" ss:Color="#FFFFFF"/>
            <Interior ss:Color="#007BFF" ss:Pattern="Solid"/>
            <Alignment ss:Horizontal="Center"/>
            <Borders>
                <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
            </Borders>
        </Style>
        <Style ss:ID="cell">
            <Font ss:Bold="1"/>
            <Alignment ss:Horizontal="Center"/>
            <Borders>
                <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
            </Borders>
        </Style>
        <Style ss:ID="greenCell">
            <Font ss:Bold="1" ss:Color="#064F1F"/>
            <Interior ss:Color="#E9F8EE" ss:Pattern="Solid"/>
            <Alignment ss:Horizontal="Center"/>
            <Borders>
                <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
            </Borders>
        </Style>
        <Style ss:ID="redCell">
            <Font ss:Bold="1" ss:Color="#8B0000"/>
            <Interior ss:Color="#FDECEC" ss:Pattern="Solid"/>
            <Alignment ss:Horizontal="Center"/>
            <Borders>
                <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
                <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
            </Borders>
        </Style>
    </Styles>
    <Worksheet ss:Name="${escapeXml(getCurrentMonthKey())}">
        <Table>${worksheetRows}</Table>
    </Worksheet>
</Workbook>`;

    downloadFile(
        `trading-balance-sheet-${getCurrentMonthKey()}.xls`,
        "application/vnd.ms-excel;charset=utf-8",
        workbook
    );
}

function escapePdfText(value) {
    return String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)")
        .replace(/[^\x20-\x7E]/g, "");
}

function stringToBytes(value) {
    const bytes = new Uint8Array(value.length);

    for (let index = 0; index < value.length; index++) {
        bytes[index] = value.charCodeAt(index) & 0xff;
    }

    return bytes;
}

function buildPdf() {
    const pageWidth = 842;
    const pageHeight = 595;
    const margin = 26;
    const rowHeight = 16;
    const lineGap = 11;
    const colWidths = [72, 72, 88, 42, 64, 64, 64, 64, 82];
    const rows = getTableData();
    const pages = [];
    let pageLines = [];
    let y = pageHeight - margin;

    function addText(text, x, currentY, size = 8, bold = false) {
        pageLines.push(
            `BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${currentY} Td (${escapePdfText(text)}) Tj ET`
        );
    }

    function addPageHeader() {
        y = pageHeight - margin;
        addText(`Trading Balance Sheet - ${getCurrentMonthKey()}`, margin, y, 14, true);
        y -= 24;

        let x = margin;
        columns.forEach((column, index) => {
            addText(column.label, x, y, 7, true);
            x += colWidths[index];
        });

        y -= rowHeight;
    }

    function finishPage() {
        pages.push(pageLines.join("\n"));
        pageLines = [];
    }

    addPageHeader();

    rows.forEach(row => {
        if (y < margin + rowHeight) {
            finishPage();
            addPageHeader();
        }

        let x = margin;

        columns.forEach((column, index) => {
            const value = String(row[column.label] ?? "").slice(0, 15);
            addText(value, x, y, 7);
            x += colWidths[index];
        });

        y -= lineGap;
    });

    finishPage();

    const objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        `<< /Type /Pages /Kids ${pages.map((_, index) => `${3 + index * 2} 0 R`).join(" ")} /Count ${pages.length} >>`
    ];

    pages.forEach((content, index) => {
        const pageObj = 3 + index * 2;
        const contentObj = pageObj + 1;

        objects.push(
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> >> >> /Contents ${contentObj} 0 R >>`
        );
        objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });

    let pdf = "%PDF-1.4\n";
    const offsets = [0];

    objects.forEach((object, index) => {
        offsets.push(pdf.length);
        pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;

    offsets.slice(1).forEach(offset => {
        pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });

    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return stringToBytes(pdf);
}

function downloadPDF() {
    saveSheet(false);

    downloadFile(
        `trading-balance-sheet-${getCurrentMonthKey()}.pdf`,
        "application/pdf",
        buildPdf()
    );
}

function printSheet() {
    saveSheet(false);
    window.print();
}

monthPicker.addEventListener("change", generateMonth);

window.onload = () => {
    const today = new Date();

    const month =
        `${today.getFullYear()}-${String(
            today.getMonth() + 1
        ).padStart(2, "0")}`;

    monthPicker.value = month;
    generateMonth();
};

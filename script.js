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

        rowData.dailyBalanceManual = row.querySelector(".dailyBalance").dataset.manual === "true";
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
                if (["dailyBalance", "payIn", "payOut", "profit", "loss", "totalBalance"].includes(key) && Number(input.value) === 0) input.value = "";
                if (key === "dailyBalance" && rowData.dailyBalanceManual) input.dataset.manual = "true";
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
                       value="">
            </td>

            <td>
                <input type="text" class="lot" maxlength="7">
            </td>

            <td>
                <input type="text" inputmode="decimal" maxlength="7" class="payIn green-column" value="">
            </td>

            <td>
                <input type="text" inputmode="decimal" maxlength="7" class="payOut red-column" value="">
            </td>

            <td>
                <input type="text" inputmode="decimal" maxlength="7" class="profit green-column" value="">
            </td>

            <td>
                <input type="text" inputmode="decimal" maxlength="7" class="loss red-column" value="">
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

function numericValue(input) {
    const value = Number.parseFloat(input.value);
    return Number.isFinite(value) ? value : 0;
}
function calculateAllRows(changedDailyRow = null) {
    const rows = Array.from(document.querySelectorAll("#sheetBody tr"));
    rows.forEach((row, index) => {
        const daily = row.querySelector(".dailyBalance");
        if (index > 0 && row !== changedDailyRow && daily.dataset.manual !== "true") {
            daily.value = rows[index - 1].querySelector(".totalBalance").value;
        }
        const payIn = row.querySelector(".payIn");
        const payOut = row.querySelector(".payOut");
        const profit = row.querySelector(".profit");
        const loss = row.querySelector(".loss");
        const hasEntries = [payIn, payOut, profit, loss].some(input => input.value.trim() !== "");
        const total = numericValue(daily) + numericValue(payIn) - numericValue(payOut)
            + numericValue(profit) - numericValue(loss);
        row.querySelector(".totalBalance").value = hasEntries ? total.toFixed(2) : "";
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
 document.querySelectorAll("#sheetBody input").forEach(input=>{ if(input.matches(".dailyBalance,.lot,.payIn,.payOut,.profit,.loss")) { input.disabled=false; input.readOnly=false; input.tabIndex=0; }  if(input.matches(".payIn,.profit,.payOut,.loss") && input.value!=="") input.dataset.entered="true"; input.addEventListener("input",()=>{if(input.matches(".payIn,.payOut,.profit,.loss")) input.dataset.entered="true"; if(input.classList.contains("dailyBalance")) input.dataset.manual="true"; calculateAllRows(input.classList.contains("dailyBalance")?input.closest("tr"):null);saveSheet(false);}); input.addEventListener("change",function(){if(this.matches(".payIn,.payOut,.profit,.loss")) this.dataset.entered="true"; if(this.classList.contains("date")) this.closest("tr").querySelector(".day").value=getDay(this.value);if(this.classList.contains("dailyBalance")) this.dataset.manual="true";calculateAllRows(this.classList.contains("dailyBalance")?this.closest("tr"):null);saveSheet(false);}); }); calculateAllRows(); saveSheet(false);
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

    function addText(text, x, currentY, size = 8, bold = false, color = "0 0 0") {
        pageLines.push(
            `${color} rg BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${currentY} Td (${escapePdfText(text)}) Tj ET`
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
            const color = column.label === "Pay In" || column.label === "Profit" ? "0 0.55 0.18" : (column.label === "Pay Out" || column.label === "Loss" ? "0.78 0.08 0.12" : "0 0 0");
            addText(value, x, y, 7, column.label === "Pay In" || column.label === "Pay Out" || column.label === "Profit" || column.label === "Loss", color);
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


// ========================================
// AALIPOUR - REPORT MANAGEMENT SYSTEM
// ========================================

const STORAGE_KEYS = {
    properties: "aalipourProperties",
    customers: "aalipourCustomers",
    contracts: "aalipourContracts",
    commissions: "aalipourCommissionHistory"
};

// خواندن اطلاعات از مرورگر
function readStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

// تبدیل عدد به تومان
function money(value) {
    return Math.round(Number(value) || 0).toLocaleString("fa-IR") + " تومان";
}

// نمایش عدد فارسی
function numberFa(value) {
    return Number(value || 0).toLocaleString("fa-IR");
}

// تاریخ ایجاد رکورد
function getRecordDate(item) {
    const value = item.createdAt || item.updatedAt;

    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

// بررسی بازه زمانی
function isInPeriod(item, days) {

    if (days === "all") return true;

    const date = getRecordDate(item);

    if (!date) return false;

    const now = new Date();

    const start = new Date();

    start.setDate(now.getDate() - Number(days));

    return date >= start && date <= now;
}

// گرفتن اطلاعات املاک
function getProperties() {

    const possibleKeys = [
        STORAGE_KEYS.properties,
        "properties",
        "aalipour_properties"
    ];

    for (const key of possibleKeys) {

        const data = readStorage(key);

        if (data.length > 0) return data;

    }

    return [];
}

// فیلتر گزارش
function getFilteredData() {

    const period = document.getElementById("reportPeriod").value;

    const contracts = readStorage(STORAGE_KEYS.contracts);
    const commissions = readStorage(STORAGE_KEYS.commissions);

    return {
        properties: getProperties(),
        customers: readStorage(STORAGE_KEYS.customers),

        contracts: contracts.filter(item =>
            isInPeriod(item, period)
        ),

        commissions: commissions.filter(item =>
            isInPeriod(item, period)
        )
    };
}

// محاسبه و نمایش آمار
function updateStatistics(data) {

    const active = data.contracts.filter(
        item => item.status === "فعال"
    );

    document.getElementById("propertyCount").textContent =
        numberFa(data.properties.length);

    document.getElementById("customerCount").textContent =
        numberFa(data.customers.length);

    document.getElementById("contractCount").textContent =
        numberFa(data.contracts.length);

    document.getElementById("activeCount").textContent =
        numberFa(active.length);

    // مجموع کمیسیون
    const totalCommission = data.commissions.reduce(
        (sum, item) => sum + (Number(item.totalCommission) || 0),
        0
    );

    // سهم مشاوران
    const consultantIncome = data.commissions.reduce(
        (sum, item) => sum + (Number(item.consultantShare) || 0),
        0
    );

    // سهم دفتر
    const officeIncome = data.commissions.reduce(
        (sum, item) => sum + (Number(item.officeShare) || 0),
        0
    );

    document.getElementById("totalCommission").textContent =
        money(totalCommission);

    document.getElementById("consultantIncome").textContent =
        money(consultantIncome);

    document.getElementById("officeIncome").textContent =
        money(officeIncome);

}

// ساخت نمودار انواع قراردادها
function renderDealChart(contracts) {

    const chart = document.getElementById("dealChart");

    chart.replaceChildren();

    const types = ["خرید", "فروش", "رهن", "اجاره"];

    const counts = {};

    types.forEach(type => {
        counts[type] = contracts.filter(
            item => item.type === type
        ).length;
    });

    const max = Math.max(1, ...Object.values(counts));

    types.forEach(type => {

        const count = counts[type];

        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("span");
        label.textContent = type;

        const track = document.createElement("div");
        track.className = "chart-track";

        const fill = document.createElement("div");
        fill.className = "chart-fill";

        fill.style.width = (count / max * 100) + "%";

        track.appendChild(fill);

        const value = document.createElement("strong");
        value.className = "chart-value";
        value.textContent = numberFa(count);

        row.append(label, track, value);

        chart.appendChild(row);

    });

}

// نمایش جدول قراردادها
function renderContracts(contracts, searchText = "") {

    const list = document.getElementById("reportContractList");

    list.replaceChildren();

    const filtered = contracts.filter(contract => {

        const text = [
            contract.number,
            contract.type,
            contract.partyOne,
            contract.partyTwo,
            contract.propertyTitle,
            contract.status
        ].join(" ").toLowerCase();

        return text.includes(searchText.toLowerCase());

    });

    document.getElementById("emptyReport").hidden =
        filtered.length > 0;

    filtered.forEach(contract => {

        const row = document.createElement("tr");

        const values = [
            contract.number,
            contract.type,
            contract.partyOne,
            contract.partyTwo,
            contract.propertyTitle,
            contract.status
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value || "-";

            row.appendChild(cell);

        });

        list.appendChild(row);

    });

}

// تولید گزارش
function updateReport() {

    const data = getFilteredData();

    updateStatistics(data);

    renderDealChart(data.contracts);

    renderContracts(
        data.contracts,
        document.getElementById("reportSearch").value
    );

    document.getElementById("reportUpdated").textContent =
        "آخرین به‌روزرسانی: " +
        new Date().toLocaleString("fa-IR");

}

// دکمه به‌روزرسانی
document.getElementById("refreshReport")
.addEventListener("click", updateReport);

// تغییر بازه گزارش
document.getElementById("reportPeriod")
.addEventListener("change", updateReport);

// جست‌وجو
document.getElementById("reportSearch")
.addEventListener("input", function() {

    const data = getFilteredData();

    renderContracts(data.contracts, this.value);

});

// چاپ گزارش
document.getElementById("printReport")
.addEventListener("click", function() {

    window.print();

});

// کپی گزارش
document.getElementById("copyReport")
.addEventListener("click", async function() {

    const data = getFilteredData();

    const commissions = data.commissions;

    const total = commissions.reduce(
        (sum, item) => sum + (Number(item.totalCommission) || 0),
        0
    );

    const consultant = commissions.reduce(
        (sum, item) => sum + (Number(item.consultantShare) || 0),
        0
    );

    const office = commissions.reduce(
        (sum, item) => sum + (Number(item.officeShare) || 0),
        0
    );

    const report = [
        "گزارش مدیریتی املاک عالی‌پور",
        "تاریخ: " + new Date().toLocaleDateString("fa-IR"),
        "تعداد املاک: " + data.properties.length,
        "تعداد مشتریان: " + data.customers.length,
        "تعداد قراردادها: " + data.contracts.length,
        "قراردادهای فعال: " +
            data.contracts.filter(item => item.status === "فعال").length,
        "مجموع کمیسیون: " + money(total),
        "سهم مشاوران: " + money(consultant),
        "سهم دفتر: " + money(office)
    ].join("\n");

    try {

        await navigator.clipboard.writeText(report);

        alert("گزارش کپی شد.");

    } catch {

        alert("کپی انجام نشد. صفحه را با Live Server باز کن.");

    }

});

// شروع
updateReport();

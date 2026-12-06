
// ======================================
// AALIPOUR - COMMISSION CALCULATOR
// ======================================

const commissionForm = document.getElementById("commissionForm");

let currentCalculation = null;

// قالب نمایش تومان
function money(value) {
    return Math.round(value).toLocaleString("fa-IR") + " تومان";
}

// خواندن سوابق
function getHistory() {
    try {
        const data = JSON.parse(
            localStorage.getItem("aalipourCommissionHistory") || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch {
        return [];
    }
}

// ذخیره سوابق
function saveHistory(history) {
    localStorage.setItem(
        "aalipourCommissionHistory",
        JSON.stringify(history)
    );
}

// محاسبه کمیسیون
commissionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const dealType = document.getElementById("dealType").value;

    const propertyName = document.getElementById("propertyName").value.trim();

    const consultantName = document.getElementById("consultantName").value.trim();

    const dealPrice = Number(document.getElementById("dealPrice").value);

    const commissionRate = Number(document.getElementById("commissionRate").value);

    const payerCount = Number(document.getElementById("payerCount").value);

    const consultantRate = Number(document.getElementById("consultantRate").value);

    const extraCost = Number(document.getElementById("extraCost").value || 0);

    // بررسی اطلاعات
    if (
        !dealType ||
        !propertyName ||
        !consultantName ||
        !Number.isFinite(dealPrice) ||
        dealPrice <= 0 ||
        !Number.isFinite(commissionRate) ||
        commissionRate < 0 ||
        commissionRate > 100 ||
        ![1, 2].includes(payerCount) ||
        !Number.isFinite(consultantRate) ||
        consultantRate < 0 ||
        consultantRate > 100 ||
        !Number.isFinite(extraCost) ||
        extraCost < 0
    ) {
        alert("اطلاعات واردشده را بررسی کن.");
        return;
    }

    // فرمول محاسبه
    const oneSideCommission =
        dealPrice * commissionRate / 100;

    const totalCommission =
        oneSideCommission * payerCount;

    const consultantShare =
        totalCommission * consultantRate / 100;

    const officeShare =
        totalCommission - consultantShare;

    const grandTotal =
        totalCommission + extraCost;

    // ذخیره نتیجه موقت
    currentCalculation = {

        id: crypto.randomUUID(),

        dealType,
        propertyName,
        consultantName,

        dealPrice,
        commissionRate,
        payerCount,
        consultantRate,

        oneSideCommission,
        totalCommission,
        consultantShare,
        officeShare,
        extraCost,
        grandTotal,

        createdAt: new Date().toISOString()

    };

    // نمایش نتیجه
    document.getElementById("oneSideCommission").textContent =
        money(oneSideCommission);

    document.getElementById("totalCommission").textContent =
        money(totalCommission);

    document.getElementById("consultantShare").textContent =
        money(consultantShare);

    document.getElementById("officeShare").textContent =
        money(officeShare);

    document.getElementById("extraResult").textContent =
        money(extraCost);

    document.getElementById("grandTotal").textContent =
        money(grandTotal);

    document.getElementById("resultCard").hidden = false;

    document.getElementById("resultCard").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// ذخیره محاسبه
document.getElementById("saveCalculation")
.addEventListener("click", function() {

    if (!currentCalculation) {
        alert("ابتدا محاسبه را انجام بده.");
        return;
    }

    const history = getHistory();

    history.unshift({
        ...currentCalculation
    });

    saveHistory(history);

    showHistory();

    alert("محاسبه با موفقیت ذخیره شد.");

    currentCalculation = null;

    document.getElementById("saveCalculation").disabled = true;

});

// کپی نتیجه فعلی
document.getElementById("copyCalculation")
.addEventListener("click", async function() {

    if (!currentCalculation) {
        alert("ابتدا محاسبه را انجام بده.");
        return;
    }

    const c = currentCalculation;

    const text = [
        "املاک عالی‌پور",
        "نوع معامله: " + c.dealType,
        "ملک: " + c.propertyName,
        "مشاور: " + c.consultantName,
        "مبلغ پایه: " + money(c.dealPrice),
        "درصد کمیسیون: " + c.commissionRate + "%",
        "تعداد پرداخت‌کنندگان: " + c.payerCount,
        "مجموع کمیسیون: " + money(c.totalCommission),
        "سهم مشاور: " + money(c.consultantShare),
        "سهم دفتر: " + money(c.officeShare),
        "هزینه اضافی: " + money(c.extraCost),
        "مجموع دریافتی: " + money(c.grandTotal)
    ].join("\n");

    try {

        await navigator.clipboard.writeText(text);

        alert("نتیجه محاسبه کپی شد.");

    } catch {

        alert("کپی انجام نشد. صفحه را با Live Server باز کن.");

    }

});

// نمایش سوابق
function showHistory(searchText = "") {

    const history = getHistory();

    const historyList = document.getElementById("historyList");

    historyList.replaceChildren();

    const filtered = history.filter(item => {

        const text = [
            item.propertyName,
            item.consultantName,
            item.dealType
        ].join(" ").toLowerCase();

        return text.includes(searchText.toLowerCase());

    });

    document.getElementById("historyCount").textContent =
        "تعداد محاسبات: " +
        history.length.toLocaleString("fa-IR");

    document.getElementById("emptyHistory").hidden =
        filtered.length > 0;

    filtered.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.propertyName,
            item.consultantName,
            item.dealType,
            money(item.totalCommission),
            money(item.consultantShare)
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        const actions = document.createElement("td");

        // کپی سابقه
        const copyButton = document.createElement("button");

        copyButton.type = "button";
        copyButton.textContent = "کپی";
        copyButton.className = "history-copy";

        copyButton.addEventListener("click", async function() {

            const text = [
                "ملک: " + item.propertyName,
                "مشاور: " + item.consultantName,
                "نوع معامله: " + item.dealType,
                "مجموع کمیسیون: " + money(item.totalCommission),
                "سهم مشاور: " + money(item.consultantShare),
                "سهم دفتر: " + money(item.officeShare)
            ].join("\n");

            try {

                await navigator.clipboard.writeText(text);

                alert("سابقه کپی شد.");

            } catch {

                alert("امکان کپی فراهم نشد.");

            }

        });

        // حذف سابقه
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "حذف";
        deleteButton.className = "history-delete";

        deleteButton.addEventListener("click", function() {

            if (!confirm("این سابقه حذف شود؟")) return;

            const remaining = getHistory().filter(
                record => record.id !== item.id
            );

            saveHistory(remaining);

            showHistory(
                document.getElementById("historySearch").value
            );

        });

        actions.append(copyButton, deleteButton);

        row.appendChild(actions);

        historyList.appendChild(row);

    });

}

// جست‌وجوی سوابق
document.getElementById("historySearch")
.addEventListener("input", function() {

    showHistory(this.value);

});

// پاک کردن فرم
document.getElementById("resetCommission")
.addEventListener("click", function() {

    currentCalculation = null;

    document.getElementById("resultCard").hidden = true;

    document.getElementById("saveCalculation").disabled = false;

});

// شروع برنامه
showHistory();

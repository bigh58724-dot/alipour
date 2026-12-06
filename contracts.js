
// =====================================
// AALIPOUR - CONTRACT MANAGEMENT
// =====================================

const contractForm = document.getElementById("contractForm");
const contractList = document.getElementById("contractList");
const contractSearch = document.getElementById("contractSearch");

let editingContractId = null;

// دریافت قراردادها
function getContracts() {
    try {
        const data = JSON.parse(
            localStorage.getItem("aalipourContracts") || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch {
        return [];
    }
}

// ذخیره قراردادها
function saveContracts(contracts) {
    localStorage.setItem(
        "aalipourContracts",
        JSON.stringify(contracts)
    );
}

// تولید شماره قرارداد
function generateContractNumber() {

    const number = Number(
        localStorage.getItem("aalipourContractCounter") || "0"
    ) + 1;

    localStorage.setItem(
        "aalipourContractCounter",
        String(number)
    );

    return "AL-" + String(number).padStart(5, "0");
}

// شماره قرارداد هنگام شروع
function prepareContractNumber() {
    if (!editingContractId) {
        document.getElementById("contractNumber").value =
            generateContractNumber();
    }
}

// پاک کردن فرم
function resetContractForm() {

    contractForm.reset();

    editingContractId = null;

    document.getElementById("contractFormTitle").textContent =
        "＋ ثبت قرارداد جدید";

    document.getElementById("contractSubmit").textContent =
        "ذخیره قرارداد";

    document.getElementById("cancelContractEdit").hidden = true;

    prepareContractNumber();
}

// گرفتن اطلاعات فرم
function readContractForm() {

    return {
        type: document.getElementById("contractType").value,
        number: document.getElementById("contractNumber").value,
        partyOne: document.getElementById("partyOne").value.trim(),
        partyTwo: document.getElementById("partyTwo").value.trim(),
        propertyTitle: document.getElementById("propertyTitle").value.trim(),
        propertyArea: document.getElementById("propertyArea").value.trim(),
        dealAmount: Number(document.getElementById("dealAmount").value),
        depositAmount: Number(document.getElementById("depositAmount").value || 0),
        monthlyRent: Number(document.getElementById("monthlyRent").value || 0),
        startDate: document.getElementById("startDate").value,
        endDate: document.getElementById("endDate").value,
        status: document.getElementById("contractStatus").value,
        description: document.getElementById("contractDescription").value.trim(),
        updatedAt: new Date().toISOString()
    };
}

// بررسی اطلاعات
function validateContract(contract) {

    if (
        !contract.type ||
        !contract.partyOne ||
        !contract.partyTwo ||
        !contract.propertyTitle ||
        !contract.startDate
    ) {
        alert("لطفاً تمام قسمت‌های ضروری را پر کن.");
        return false;
    }

    const amounts = [
        contract.dealAmount,
        contract.depositAmount,
        contract.monthlyRent
    ];

    if (amounts.some(amount => !Number.isFinite(amount) || amount < 0)) {
        alert("مبلغ‌ها باید عدد معتبر و غیرمنفی باشند.");
        return false;
    }

    if (
        contract.endDate &&
        contract.endDate < contract.startDate
    ) {
        alert("تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.");
        return false;
    }

    return true;
}

// ثبت یا ویرایش قرارداد
contractForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const contract = readContractForm();

    if (!validateContract(contract)) return;

    const contracts = getContracts();

    if (editingContractId) {

        const index = contracts.findIndex(
            item => item.id === editingContractId
        );

        if (index === -1) {
            alert("قرارداد پیدا نشد.");
            return;
        }

        contract.id = editingContractId;
        contract.createdAt = contracts[index].createdAt;

        contracts[index] = contract;

        alert("قرارداد با موفقیت ویرایش شد.");

    } else {

        contract.id = crypto.randomUUID();
        contract.createdAt = new Date().toISOString();

        contracts.push(contract);

        alert("قرارداد جدید ثبت شد.");
    }

    saveContracts(contracts);

    resetContractForm();

    showContracts(contractSearch.value);

});

// نمایش آمار
function updateContractStats(contracts) {

    document.getElementById("totalContracts").textContent =
        contracts.length.toLocaleString("fa-IR");

    document.getElementById("activeContracts").textContent =
        contracts.filter(c => c.status === "فعال")
            .length.toLocaleString("fa-IR");

    document.getElementById("completedContracts").textContent =
        contracts.filter(c => c.status === "تکمیل‌شده")
            .length.toLocaleString("fa-IR");
}

// ساخت دکمه
function createActionButton(title, className, callback) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = title;
    button.className = className;

    button.addEventListener("click", callback);

    return button;
}

// نمایش قراردادها
function showContracts(searchText = "") {

    const contracts = getContracts();

    contractList.replaceChildren();

    const filtered = contracts.filter(contract => {

        const text = [
            contract.number,
            contract.type,
            contract.partyOne,
            contract.partyTwo,
            contract.propertyTitle,
            contract.propertyArea,
            contract.status
        ].join(" ").toLowerCase();

        return text.includes(searchText.toLowerCase());

    });

    updateContractStats(contracts);

    document.getElementById("contractCount").textContent =
        "تعداد قراردادها: " +
        contracts.length.toLocaleString("fa-IR");

    document.getElementById("emptyContracts").hidden =
        filtered.length !== 0;

    filtered.forEach(contract => {

        const row = document.createElement("tr");

        const values = [
            contract.number,
            contract.type,
            contract.partyOne,
            contract.partyTwo,
            contract.propertyTitle,
            Number(contract.dealAmount).toLocaleString("fa-IR") + " تومان",
            contract.status
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "-";

            row.appendChild(cell);

        });

        const actions = document.createElement("td");

        // ویرایش
        const editButton = createActionButton(
            "ویرایش",
            "contract-edit",
            () => editContract(contract.id)
        );

        // کپی
        const copyButton = createActionButton(
            "کپی",
            "contract-copy",
            () => copyContract(contract)
        );

        // حذف
        const deleteButton = createActionButton(
            "حذف",
            "contract-delete",
            () => deleteContract(contract.id)
        );

        actions.append(
            editButton,
            copyButton,
            deleteButton
        );

        row.appendChild(actions);

        contractList.appendChild(row);

    });

}

// ویرایش قرارداد
function editContract(id) {

    const contract = getContracts().find(item => item.id === id);

    if (!contract) return;

    editingContractId = id;

    const fields = {
        contractType: "type",
        contractNumber: "number",
        partyOne: "partyOne",
        partyTwo: "partyTwo",
        propertyTitle: "propertyTitle",
        propertyArea: "propertyArea",
        dealAmount: "dealAmount",
        depositAmount: "depositAmount",
        monthlyRent: "monthlyRent",
        startDate: "startDate",
        endDate: "endDate",
        contractStatus: "status",
        contractDescription: "description"
    };

    Object.entries(fields).forEach(([elementId, key]) => {
        document.getElementById(elementId).value =
            contract[key] ?? "";
    });

    document.getElementById("contractFormTitle").textContent =
        "ویرایش قرارداد " + contract.number;

    document.getElementById("contractSubmit").textContent =
        "ذخیره تغییرات";

    document.getElementById("cancelContractEdit").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// کپی قرارداد
async function copyContract(contract) {

    const text = [
        "املاک عالی‌پور",
        "شماره قرارداد: " + contract.number,
        "نوع قرارداد: " + contract.type,
        "طرف اول: " + contract.partyOne,
        "طرف دوم: " + contract.partyTwo,
        "ملک: " + contract.propertyTitle,
        "منطقه: " + contract.propertyArea,
        "مبلغ معامله: " + contract.dealAmount + " تومان",
        "ودیعه: " + contract.depositAmount + " تومان",
        "اجاره ماهانه: " + contract.monthlyRent + " تومان",
        "تاریخ شروع: " + contract.startDate,
        "تاریخ پایان: " + (contract.endDate || "ثبت نشده"),
        "وضعیت: " + contract.status,
        "توضیحات: " + contract.description
    ].join("\n");

    try {

        await navigator.clipboard.writeText(text);

        alert("اطلاعات قرارداد کپی شد.");

    } catch {

        alert("کپی انجام نشد. صفحه را با Live Server باز کن.");

    }

}

// حذف قرارداد
function deleteContract(id) {

    const confirmed = confirm(
        "آیا از حذف این قرارداد مطمئن هستی؟"
    );

    if (!confirmed) return;

    const remaining = getContracts().filter(
        item => item.id !== id
    );

    saveContracts(remaining);

    if (editingContractId === id) {
        resetContractForm();
    }

    showContracts(contractSearch.value);

}

// جست‌وجو
contractSearch.addEventListener("input", function() {

    showContracts(this.value);

});

// لغو ویرایش
document.getElementById("cancelContractEdit")
    .addEventListener("click", resetContractForm);

// شروع برنامه
prepareContractNumber();
showContracts();

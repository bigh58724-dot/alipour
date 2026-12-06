
const customerForm = document.getElementById("customerForm");
const customerList = document.getElementById("customerList");
const customerSearch = document.getElementById("customerSearch");
const customerCount = document.getElementById("customerCount");
const emptyCustomers = document.getElementById("emptyCustomers");

let editingCustomerId = null;

// خواندن مشتریان
function getCustomers() {
    return JSON.parse(
        localStorage.getItem("aalipourCustomers") || "[]"
    );
}

// ذخیره مشتریان
function saveCustomers(customers) {
    localStorage.setItem(
        "aalipourCustomers",
        JSON.stringify(customers)
    );
}

// پاک کردن فرم
function resetCustomerForm() {
    customerForm.reset();
    editingCustomerId = null;

    document.getElementById("formTitle").textContent =
        "＋ ثبت مشتری جدید";

    document.getElementById("submitButton").textContent =
        "ذخیره مشتری";

    document.getElementById("cancelEdit").hidden = true;
}

// ثبت و ویرایش مشتری
customerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();

    if (!name || !phone) {
        alert("نام و شماره تماس را وارد کن.");
        return;
    }

    const customers = getCustomers();

    const customer = {
        id: editingCustomerId || crypto.randomUUID(),
        name: name,
        phone: phone,
        request: document.getElementById("customerRequest").value,
        budget: document.getElementById("customerBudget").value,
        area: document.getElementById("customerArea").value.trim(),
        category: document.getElementById("customerCategory").value,
        description: document.getElementById("customerDescription").value.trim(),
        updatedAt: new Date().toISOString()
    };

    if (editingCustomerId) {

        const index = customers.findIndex(
            item => item.id === editingCustomerId
        );

        if (index !== -1) {
            customers[index] = {
                ...customers[index],
                ...customer
            };
        }

        alert("اطلاعات مشتری ویرایش شد.");

    } else {

        customers.push(customer);

        alert("مشتری جدید ثبت شد.");

    }

    saveCustomers(customers);

    resetCustomerForm();

    showCustomers(customerSearch.value);

});

// نمایش مشتریان
function showCustomers(searchText = "") {

    const customers = getCustomers();

    customerList.innerHTML = "";

    const filtered = customers.filter(function(customer) {

        const text = [
            customer.name,
            customer.phone,
            customer.area,
            customer.request,
            customer.category
        ].join(" ").toLowerCase();

        return text.includes(searchText.toLowerCase());

    });

    customerCount.textContent =
        "تعداد مشتریان: " + customers.length.toLocaleString("fa-IR");

    emptyCustomers.style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(function(customer) {

        const row = document.createElement("tr");

        const values = [
            customer.name,
            customer.phone,
            customer.request,
            customer.budget
                ? Number(customer.budget).toLocaleString("fa-IR") + " تومان"
                : "تعیین نشده",
            customer.area || "-"
        ];

        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        const actions = document.createElement("td");

        // ویرایش
        const editButton = document.createElement("button");

        editButton.textContent = "ویرایش";
        editButton.className = "edit-customer";

        editButton.addEventListener("click", function() {

            document.getElementById("customerName").value = customer.name;
            document.getElementById("customerPhone").value = customer.phone;
            document.getElementById("customerRequest").value = customer.request;
            document.getElementById("customerBudget").value = customer.budget;
            document.getElementById("customerArea").value = customer.area;
            document.getElementById("customerCategory").value = customer.category;
            document.getElementById("customerDescription").value = customer.description;

            editingCustomerId = customer.id;

            document.getElementById("formTitle").textContent =
                "ویرایش اطلاعات مشتری";

            document.getElementById("submitButton").textContent =
                "ذخیره تغییرات";

            document.getElementById("cancelEdit").hidden = false;

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

        // کپی اطلاعات
        const copyButton = document.createElement("button");

        copyButton.textContent = "کپی";
        copyButton.className = "copy-customer";

        copyButton.addEventListener("click", async function() {

            const copyText = [
                "نام: " + customer.name,
                "تلفن: " + customer.phone,
                "درخواست: " + customer.request,
                "بودجه: " + customer.budget,
                "منطقه: " + customer.area,
                "نوع ملک: " + customer.category,
                "توضیحات: " + customer.description
            ].join("\n");

            try {
                await navigator.clipboard.writeText(copyText);
                alert("اطلاعات مشتری کپی شد.");
            } catch {
                alert("دسترسی کپی فراهم نیست. صفحه را با Live Server باز کن.");
            }

        });

        // حذف
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "حذف";
        deleteButton.className = "delete-customer";

        deleteButton.addEventListener("click", function() {

            if (!confirm("آیا از حذف این مشتری مطمئن هستی؟")) {
                return;
            }

            const remaining = getCustomers().filter(
                item => item.id !== customer.id
            );

            saveCustomers(remaining);

            showCustomers(customerSearch.value);

            if (editingCustomerId === customer.id) {
                resetCustomerForm();
            }

        });

        actions.append(editButton, copyButton, deleteButton);

        row.appendChild(actions);

        customerList.appendChild(row);

    });

}

// جست‌وجو
customerSearch.addEventListener("input", function() {
    showCustomers(this.value);
});

// لغو ویرایش
document.getElementById("cancelEdit").addEventListener("click", function() {
    resetCustomerForm();
});

// شروع برنامه
showCustomers();

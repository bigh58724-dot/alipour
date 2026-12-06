
// تاریخ امروز
const today = document.getElementById("today");

today.textContent = new Date().toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric"
});

// جست‌وجوی ملک
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {
    const searchText = this.value.trim().toLowerCase();

    const rows = document.querySelectorAll("#propertyTable tr");

    rows.forEach(function (row) {
        const rowText = row.textContent.toLowerCase();

        row.style.display = rowText.includes(searchText)
            ? ""
            : "none";
    });
});

// شمارش فایل‌های ملکی
function updateCounts() {
    const rows = document.querySelectorAll("#propertyTable tr");

    let sale = 0;
    let rent = 0;

    rows.forEach(function (row) {
        const type = row.children[3].textContent.trim();

        if (type === "فروش") {
            sale++;
        } else {
            rent++;
        }
    });

    document.getElementById("totalCount").textContent =
        rows.length.toLocaleString("fa-IR");

    document.getElementById("saleCount").textContent =
        sale.toLocaleString("fa-IR");

    document.getElementById("rentCount").textContent =
        rent.toLocaleString("fa-IR");
}

// افزودن ملک جدید
document.getElementById("addProperty").addEventListener("click", function () {

    const name = prompt("عنوان ملک را وارد کن:");

    if (!name || !name.trim()) return;

    const area = prompt("نام منطقه را وارد کن:");
    if (!area || !area.trim()) return;

    const size = prompt("متراژ ملک را وارد کن:");
    if (!size || !size.trim()) return;

    const type = prompt("نوع معامله را بنویس: فروش یا رهن یا اجاره");

    if (!type) return;

    const normalizedType = type.trim();

    if (!["فروش", "رهن", "اجاره"].includes(normalizedType)) {
        alert("نوع معامله را درست وارد کن.");
        return;
    }

    const price = prompt("قیمت ملک را وارد کن:");
    if (!price || !price.trim()) return;

    const row = document.createElement("tr");

    const values = [
        name.trim(),
        area.trim(),
        size.trim() + " متر",
        normalizedType,
        price.trim(),
        "فعال"
    ];

    values.forEach(function (value, index) {

        const cell = document.createElement("td");

        if (index === 5) {
            const status = document.createElement("span");
            status.className =
                normalizedType === "فروش"
                    ? "status sale"
                    : "status rent";

            status.textContent = value;
            cell.appendChild(status);
        } else {
            cell.textContent = value;
        }

        row.appendChild(cell);
    });

    document.getElementById("propertyTable").appendChild(row);

    updateCounts();

    alert("ملک به جدول داشبورد اضافه شد!");
});

// انتخاب منوی کناری
document.querySelectorAll(".menu-item").forEach(function (item) {

    item.addEventListener("click", function (event) {
        event.preventDefault();

        document.querySelectorAll(".menu-item").forEach(function (menu) {
            menu.classList.remove("active");
        });

        this.classList.add("active");
    });

});

// محاسبه اولیه
updateCounts();

document.querySelectorAll("[data-coming]").forEach(function(item) {
    item.addEventListener("click", function(event) {
        event.preventDefault();

        alert(
            "بخش " + this.dataset.coming +
            " هنوز ساخته نشده است. در درس‌های بعدی فعال می‌شود."
        );
    });
});
<script src="theme.js"></script>

const form = document.getElementById("propertyForm");
const imagesInput = document.getElementById("images");
const preview = document.getElementById("imagePreview");

// نمایش پیش‌نمایش تصاویر
imagesInput.addEventListener("change", function () {

    preview.innerHTML = "";

    const files = Array.from(this.files);

    files.forEach(function (file) {

        if (!file.type.startsWith("image/")) return;

        const image = document.createElement("img");

        const url = URL.createObjectURL(file);

        image.src = url;

        preview.appendChild(image);
    });

});

// دریافت اطلاعات فرم
form.addEventListener("submit", function (event) {

    event.preventDefault();

    const property = {
        id: crypto.randomUUID(),

        title: document.getElementById("title").value,
        category: document.getElementById("category").value,
        deal: document.getElementById("deal").value,
        area: document.getElementById("area").value,

        size: document.getElementById("size").value,
        rooms: document.getElementById("rooms").value,

        price: document.getElementById("price").value,
        deposit: document.getElementById("deposit").value,
        rent: document.getElementById("rent").value,

        owner: document.getElementById("owner").value,
        phone: document.getElementById("phone").value,

        parking: document.getElementById("parking").value,
        elevator: document.getElementById("elevator").value,
        storage: document.getElementById("storage").value,

        address: document.getElementById("address").value,
        description: document.getElementById("description").value,

        createdAt: new Date().toISOString()
    };

    // ذخیره موقت اطلاعات در مرورگر
    const properties = JSON.parse(
        localStorage.getItem("aalipourProperties") || "[]"
    );

    properties.push(property);

    localStorage.setItem(
        "aalipourProperties",
        JSON.stringify(properties)
    );

    alert("ملک با موفقیت ثبت شد!");

    form.reset();
    preview.innerHTML = "";

});

const list = document.getElementById("propertiesList");
const search = document.getElementById("propertySearch");
const count = document.getElementById("propertyCount");
const emptyMessage = document.getElementById("emptyMessage");

// خواندن اطلاعات ذخیره شده
function getProperties() {
    return JSON.parse(
        localStorage.getItem("aalipourProperties") || "[]"
    );
}

// ذخیره اطلاعات
function saveProperties(properties) {
    localStorage.setItem(
        "aalipourProperties",
        JSON.stringify(properties)
    );
}

// نمایش املاک
function showProperties(searchText = "") {

    const properties = getProperties();

    list.innerHTML = "";

    const filtered = properties.filter(function(property) {

        const text = [
            property.title,
            property.area,
            property.deal,
            property.category,
            property.owner
        ].join(" ").toLowerCase();

        return text.includes(searchText.toLowerCase());

    });

    count.textContent =
        "تعداد املاک: " + properties.length.toLocaleString("fa-IR");

    emptyMessage.style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(function(property) {

        const row = document.createElement("tr");

        const values = [
            property.title,
            property.area,
            property.size + " متر",
            property.deal,
            property.price || property.deposit || "توافقی"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        // دکمه کپی
        const copyButton = document.createElement("button");
        copyButton.textContent = "کپی";
        copyButton.className = "copy-button";

        copyButton.addEventListener("click", function() {

            const copiedProperty = {
                ...property,
                id: crypto.randomUUID(),
                title: property.title + " (کپی)",
                createdAt: new Date().toISOString()
            };

            const allProperties = getProperties();

            allProperties.push(copiedProperty);

            saveProperties(allProperties);

            alert("یک نسخه کپی از ملک ساخته شد.");

            showProperties(search.value);

        });

        // دکمه حذف
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {

            const confirmed = confirm(
                "آیا از حذف این ملک مطمئن هستی؟"
            );

            if (!confirmed) return;

            const remaining = getProperties().filter(function(item) {
                return item.id !== property.id;
            });

            saveProperties(remaining);

            showProperties(search.value);

        });

        actions.appendChild(copyButton);
        actions.appendChild(deleteButton);

        row.appendChild(actions);

        list.appendChild(row);

    });

}

// جست‌وجوی زنده
search.addEventListener("input", function() {
    showProperties(this.value);
});

// اجرای اولیه
showProperties();

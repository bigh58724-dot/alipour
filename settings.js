
// دریافت عناصر صفحه
const officeName = document.getElementById("officeName");
const managerName = document.getElementById("managerName");
const officePhone = document.getElementById("officePhone");
const officeCity = document.getElementById("officeCity");
const currency = document.getElementById("currency");
const darkMode = document.getElementById("darkMode");

// بارگذاری تنظیمات قبلی
function loadSettings() {

    const settings = JSON.parse(
        localStorage.getItem("aalipourSettings") || "{}"
    );

    officeName.value = settings.officeName || "املاک عالی‌پور";
    managerName.value = settings.managerName || "";
    officePhone.value = settings.officePhone || "";
    officeCity.value = settings.officeCity || "اهواز";
    currency.value = settings.currency || "تومان";
    darkMode.checked = settings.darkMode === true;

    applyTheme();

}

// ذخیره تنظیمات
document.getElementById("saveOffice").addEventListener("click", function() {

    const settings = {
        officeName: officeName.value.trim(),
        managerName: managerName.value.trim(),
        officePhone: officePhone.value.trim(),
        officeCity: officeCity.value.trim(),
        currency: currency.value,
        darkMode: darkMode.checked
    };

    localStorage.setItem(
        "aalipourSettings",
        JSON.stringify(settings)
    );

    alert("تنظیمات با موفقیت ذخیره شد.");

});

// تغییر حالت تاریک
function applyTheme() {
    document.body.classList.toggle(
        "dark-theme",
        darkMode.checked
    );
}

darkMode.addEventListener("change", function() {

    applyTheme();

    const settings = JSON.parse(
        localStorage.getItem("aalipourSettings") || "{}"
    );

    settings.darkMode = darkMode.checked;

    localStorage.setItem(
        "aalipourSettings",
        JSON.stringify(settings)
    );

});

// تهیه نسخه پشتیبان
document.getElementById("backupBtn").addEventListener("click", function() {

    const backup = {
        app: "AALIPOUR REAL ESTATE",
        version: "1.0.0",
        createdAt: new Date().toISOString(),

        properties: JSON.parse(
            localStorage.getItem("aalipourProperties") || "[]"
        ),

        settings: JSON.parse(
            localStorage.getItem("aalipourSettings") || "{}"
        )
    };

    const file = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "aalipour-backup.json";

    link.click();

    URL.revokeObjectURL(url);

    alert("نسخه پشتیبان دانلود شد.");

});

// بازیابی نسخه پشتیبان
document.getElementById("restoreFile").addEventListener("change", async function() {

    const file = this.files[0];

    if (!file) return;

    try {

        if (file.size > 5 * 1024 * 1024) {
            throw new Error("حجم فایل بیشتر از ۵ مگابایت است.");
        }

        const text = await file.text();
        const backup = JSON.parse(text);

        if (
            backup.app !== "AALIPOUR REAL ESTATE" ||
            !Array.isArray(backup.properties) ||
            typeof backup.settings !== "object" ||
            backup.settings === null ||
            Array.isArray(backup.settings)
        ) {
            throw new Error("ساختار فایل پشتیبان معتبر نیست.");
        }

        const valid = backup.properties.every(function(property) {
            return (
                property &&
                typeof property.id === "string" &&
                typeof property.title === "string" &&
                typeof property.area === "string"
            );
        });

        if (!valid) {
            throw new Error("اطلاعات املاک در فایل معتبر نیست.");
        }

        const confirmed = confirm(
            "بازیابی اطلاعات، اطلاعات فعلی املاک و تنظیمات را جایگزین می‌کند. ادامه می‌دهی؟"
        );

        if (!confirmed) return;

        localStorage.setItem(
            "aalipourProperties",
            JSON.stringify(backup.properties)
        );

        localStorage.setItem(
            "aalipourSettings",
            JSON.stringify(backup.settings)
        );

        alert("اطلاعات با موفقیت بازیابی شد.");

        location.reload();

    } catch (error) {

        alert("خطا در بازیابی: " + error.message);

    } finally {

        this.value = "";

    }

});

// پاک کردن املاک
document.getElementById("clearBtn").addEventListener("click", function() {

    const confirmed = confirm(
        "هشدار! تمام فایل‌های ملکی ذخیره‌شده حذف می‌شوند. آیا نسخه پشتیبان داری؟"
    );

    if (!confirmed) return;

    const secondConfirm = confirm(
        "این عملیات قابل بازگشت نیست. مطمئنی؟"
    );

    if (!secondConfirm) return;

    localStorage.removeItem("aalipourProperties");

    alert("فایل‌های ملکی پاک شدند.");

});

// شروع صفحه
loadSettings();

const accentColor = document.getElementById("accentColor");
const saveAppearance = document.getElementById("saveAppearance");

accentColor.value =
    localStorage.getItem("aalipourAccent") || "gold";

saveAppearance.addEventListener("click", function () {

    const theme = darkMode.checked ? "dark" : "light";

    window.aalipourTheme.apply(theme);
    window.aalipourTheme.setAccent(accentColor.value);

    const settings = JSON.parse(
        localStorage.getItem("aalipourSettings") || "{}"
    );

    settings.darkMode = darkMode.checked;
    settings.currency = currency.value;
    settings.accentColor = accentColor.value;

    localStorage.setItem(
        "aalipourSettings",
        JSON.stringify(settings)
    );

    alert("ظاهر برنامه با موفقیت ذخیره شد.");

});

accentColor.addEventListener("change", function () {
    window.aalipourTheme.setAccent(this.value);
});
darkMode.checked = window.aalipourTheme.get() === "dark";

// ======================================
// AALIPOUR - SETTINGS MANAGEMENT
// ======================================

const OFFICE_KEY = "aalipourOfficeSettings";
const THEME_KEY = "aalipourTheme";

// کلیدهای اطلاعات نرم‌افزار
const DATA_KEYS = [
    "aalipourCustomers",
    "aalipourContracts",
    "aalipourCommissionHistory",
    "aalipourProperties",
    "properties",
    "aalipour_properties"
];

// خواندن اطلاعات
function readData(key) {

    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
        return [];
    }

}

// ======================================
// مشخصات دفتر
// ======================================

function loadOfficeSettings() {

    let office = {};

    try {
        office = JSON.parse(
            localStorage.getItem(OFFICE_KEY) || "{}"
        );
    } catch {
        office = {};
    }

    document.getElementById("officeName").value =
        office.name || "املاک عالی‌پور";

    document.getElementById("managerName").value =
        office.manager || "";

    document.getElementById("officePhone").value =
        office.phone || "";

    document.getElementById("officePhone2").value =
        office.phone2 || "";

    document.getElementById("officeAddress").value =
        office.address || "";

    document.getElementById("officeDescription").value =
        office.description || "";

}

// ذخیره مشخصات دفتر
document.getElementById("officeForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const office = {

        name: document.getElementById("officeName").value.trim(),

        manager: document.getElementById("managerName").value.trim(),

        phone: document.getElementById("officePhone").value.trim(),

        phone2: document.getElementById("officePhone2").value.trim(),

        address: document.getElementById("officeAddress").value.trim(),

        description: document.getElementById("officeDescription").value.trim()

    };

    if (!office.name) {
        alert("نام دفتر را وارد کن.");
        return;
    }

    localStorage.setItem(
        OFFICE_KEY,
        JSON.stringify(office)
    );

    alert("مشخصات دفتر ذخیره شد.");

});

// ======================================
// تنظیمات حالت روز و شب
// ======================================

function applyTheme(theme) {

    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );

    localStorage.setItem(THEME_KEY, theme);

    document.getElementById("themeStatus").textContent =
        theme === "dark"
            ? "حالت شب فعال است."
            : "حالت روز فعال است.";

}

document.getElementById("lightTheme")
.addEventListener("click", function() {

    applyTheme("light");

});

document.getElementById("darkTheme")
.addEventListener("click", function() {

    applyTheme("dark");

});

// خواندن ظاهر ذخیره‌شده
const savedTheme = localStorage.getItem(THEME_KEY);

applyTheme(savedTheme === "dark" ? "dark" : "light");

// ======================================
// وضعیت اطلاعات
// ======================================

function updateStorageStatus() {

    const customers = readData("aalipourCustomers");

    const contracts = readData("aalipourContracts");

    const commissions = readData("aalipourCommissionHistory");

    document.getElementById("storedCustomers").textContent =
        customers.length.toLocaleString("fa-IR");

    document.getElementById("storedContracts").textContent =
        contracts.length.toLocaleString("fa-IR");

    document.getElementById("storedCommissions").textContent =
        commissions.length.toLocaleString("fa-IR");

}

document.getElementById("refreshStorage")
.addEventListener("click", updateStorageStatus);

// ======================================
// ساخت نسخه پشتیبان
// ======================================

function createBackup() {

    const data = {};

    DATA_KEYS.forEach(key => {

        const value = localStorage.getItem(key);

        if (value !== null) {
            data[key] = value;
        }

    });

    data[OFFICE_KEY] =
        localStorage.getItem(OFFICE_KEY) || "{}";

    data[THEME_KEY] =
        localStorage.getItem(THEME_KEY) || "light";

    return {

        app: "AALIPOUR REAL ESTATE",

        version: 1,

        createdAt: new Date().toISOString(),

        data: data

    };

}

// دانلود نسخه پشتیبان
document.getElementById("backupButton")
.addEventListener("click", function() {

    try {

        const backup = createBackup();

        const content = JSON.stringify(backup, null, 2);

        const blob = new Blob(
            [content],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            "AALIPOUR-Backup-" +
            new Date().toISOString().slice(0, 10) +
            ".json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        document.getElementById("backupStatus").textContent =
            "نسخه پشتیبان دانلود شد.";

    } catch {

        alert("ساخت نسخه پشتیبان ناموفق بود.");

    }

});

// ======================================
// بازیابی نسخه پشتیبان
// ======================================

document.getElementById("restoreFile")
.addEventListener("change", async function() {

    const file = this.files[0];

    if (!file) return;

    try {

        const content = await file.text();

        const backup = JSON.parse(content);

        if (
            backup.app !== "AALIPOUR REAL ESTATE" ||
            backup.version !== 1 ||
            !backup.data ||
            typeof backup.data !== "object" ||
            Array.isArray(backup.data)
        ) {
            throw new Error("فایل پشتیبان معتبر نیست.");
        }

        // بررسی اطلاعات قبل از بازیابی
        const allowedKeys = [
            ...DATA_KEYS,
            OFFICE_KEY,
            THEME_KEY
        ];

        for (const key of Object.keys(backup.data)) {

            if (!allowedKeys.includes(key)) {
                throw new Error("فایل دارای اطلاعات ناشناخته است.");
            }

            const value = backup.data[key];

            if (typeof value !== "string") {
                throw new Error("ساختار اطلاعات صحیح نیست.");
            }

            if (DATA_KEYS.includes(key)) {

                const parsed = JSON.parse(value);

                if (!Array.isArray(parsed)) {
                    throw new Error("ساختار اطلاعات ناقص است.");
                }

            }

        }

        const confirmed = confirm(
            "بازیابی، اطلاعات فعلی بخش‌های موجود در فایل را جایگزین می‌کند. ابتدا نسخه پشتیبان فعلی را دانلود کرده‌ای؟ ادامه می‌دهی؟"
        );

        if (!confirmed) return;

        // ذخیره اطلاعات بازیابی‌شده
        Object.entries(backup.data).forEach(([key, value]) => {

            localStorage.setItem(key, value);

        });

        alert("بازیابی اطلاعات انجام شد. صفحه را دوباره باز کن.");

        location.reload();

    } catch (error) {

        alert("خطا در بازیابی: " + error.message);

    } finally {

        this.value = "";

    }

});

// ======================================
// پاک کردن اطلاعات آزمایشی
// ======================================

document.getElementById("clearDemoData")
.addEventListener("click", function() {

    const confirmed = confirm(
        "هشدار: اطلاعات مشتریان، قراردادها و کمیسیون‌ها حذف خواهند شد. آیا قبلاً نسخه پشتیبان گرفته‌ای؟"
    );

    if (!confirmed) return;

    const secondConfirm = confirm(
        "این عملیات قابل بازگشت نیست. برای ادامه تأیید کن."
    );

    if (!secondConfirm) return;

    const keysToDelete = [
        "aalipourCustomers",
        "aalipourContracts",
        "aalipourCommissionHistory",
        "aalipourProperties",
        "properties",
        "aalipour_properties"
    ];

    keysToDelete.forEach(key => {
        localStorage.removeItem(key);
    });

    updateStorageStatus();

    alert("اطلاعات آزمایشی پاک شدند.");

});

// ======================================
// شروع تنظیمات
// ======================================

loadOfficeSettings();

updateStorageStatus();

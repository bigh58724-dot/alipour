
"use strict";

// مدیریت کاربران عالی پور

const USER_STORAGE = "aalipour_users_v1";

const get = id => document.getElementById(id);

// تاریخ
get("today").textContent = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "full"
}).format(new Date());

// کاربران نمونه
const sampleUsers = [
    {
        id: "1",
        name: "مدیر عالی پور",
        username: "admin",
        phone: "09120000000",
        email: "admin@example.com",
        role: "مدیر",
        status: "فعال"
    },
    {
        id: "2",
        name: "علی محمدی",
        username: "ali",
        phone: "09121111111",
        email: "ali@example.com",
        role: "مشاور",
        status: "فعال"
    },
    {
        id: "3",
        name: "رضا احمدی",
        username: "reza",
        phone: "09122222222",
        email: "reza@example.com",
        role: "کارمند",
        status: "فعال"
    },
    {
        id: "4",
        name: "محمد رضایی",
        username: "mohammad",
        phone: "09123333333",
        email: "m@example.com",
        role: "مشاور",
        status: "غیرفعال"
    }
];

// خواندن اطلاعات
function loadUsers() {
    try {
        const saved = localStorage.getItem(USER_STORAGE);

        if (saved === null) {
            localStorage.setItem(
                USER_STORAGE,
                JSON.stringify(sampleUsers)
            );
            return [...sampleUsers];
        }

        const data = JSON.parse(saved);

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error(error);
        alert("خطا در خواندن اطلاعات کاربران.");
        return [];
    }
}

let users = loadUsers();

// ذخیره اطلاعات
function saveUsers() {
    try {
        localStorage.setItem(
            USER_STORAGE,
            JSON.stringify(users)
        );
        return true;
    } catch (error) {
        console.error(error);
        alert("ذخیره اطلاعات انجام نشد.");
        return false;
    }
}

// امن‌سازی نمایش متن
function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// آمار کاربران
function updateUserStats() {

    get("totalUsers").textContent = users.length;

    get("activeUsers").textContent =
        users.filter(u => u.status === "فعال").length;

    get("inactiveUsers").textContent =
        users.filter(u => u.status === "غیرفعال").length;

    get("adminUsers").textContent =
        users.filter(u => u.role === "مدیر").length;
}

// نمایش کاربران
function renderUsers() {

    const search = get("userSearch").value.trim().toLowerCase();
    const role = get("roleFilter").value;
    const status = get("userStatusFilter").value;

    const filtered = users.filter(user => {

        const text = [
            user.name,
            user.username,
            user.phone,
            user.email
        ].join(" ").toLowerCase();

        return (
            text.includes(search) &&
            (!role || user.role === role) &&
            (!status || user.status === status)
        );
    });

    get("visibleUsers").textContent =
        new Intl.NumberFormat("fa-IR").format(filtered.length);

    get("usersEmpty").hidden = filtered.length !== 0;

    get("usersTableBody").innerHTML = filtered.map(user => {

        const statusClass =
            user.status === "فعال" ? "active" : "inactive";

        return `
            <tr>
                <td>${escapeText(user.name)}</td>
                <td>${escapeText(user.username)}</td>
                <td>${escapeText(user.phone || "-")}</td>
                <td>
                    <span class="user-role">
                        ${escapeText(user.role)}
                    </span>
                </td>
                <td>
                    <span class="user-status ${statusClass}">
                        ${escapeText(user.status)}
                    </span>
                </td>
                <td>
                    <div class="user-actions">

                        <button
                            class="user-edit"
                            data-action="edit"
                            data-id="${escapeText(user.id)}">
                            ویرایش
                        </button>

                        <button
                            class="user-delete"
                            data-action="delete"
                            data-id="${escapeText(user.id)}">
                            حذف
                        </button>

                    </div>
                </td>
            </tr>
        `;
    }).join("");

    updateUserStats();
}

// بازکردن فرم
function openUserModal(user = null) {

    get("userForm").reset();
    get("userEditId").value = "";

    get("userModalTitle").textContent =
        user ? "ویرایش کاربر" : "افزودن کاربر جدید";

    if (user) {
        get("userEditId").value = user.id;
        get("fullName").value = user.name;
        get("username").value = user.username;
        get("userPhone").value = user.phone || "";
        get("userEmail").value = user.email || "";
        get("userRole").value = user.role;
        get("userStatus").value = user.status;
    }

    get("userModal").hidden = false;
    get("fullName").focus();
}

// بستن فرم
function closeUserModal() {
    get("userModal").hidden = true;
}

get("addUserBtn").addEventListener("click", () => {
    openUserModal();
});

get("closeUserModal").addEventListener("click", closeUserModal);
get("cancelUser").addEventListener("click", closeUserModal);

get("userModal").addEventListener("click", event => {
    if (event.target === get("userModal")) {
        closeUserModal();
    }
});

// ثبت و ویرایش
get("userForm").addEventListener("submit", event => {

    event.preventDefault();

    const editId = get("userEditId").value;

    const userData = {

        id: editId || (
            Date.now().toString() +
            Math.random().toString(36).slice(2, 7)
        ),

        name: get("fullName").value.trim(),

        username: get("username").value.trim(),

        phone: get("userPhone").value.trim(),

        email: get("userEmail").value.trim(),

        role: get("userRole").value,

        status: get("userStatus").value
    };

    if (!userData.name || !userData.username) {
        alert("نام و نام کاربری الزامی است.");
        return;
    }

    // جلوگیری از نام کاربری تکراری
    const duplicate = users.some(user =>
        user.username.toLowerCase() ===
            userData.username.toLowerCase() &&
        user.id !== editId
    );

    if (duplicate) {
        alert("این نام کاربری قبلاً ثبت شده است.");
        return;
    }

    if (editId) {

        const index = users.findIndex(u => u.id === editId);

        if (index === -1) {
            alert("کاربر پیدا نشد.");
            return;
        }

        users[index] = userData;

    } else {

        users.unshift(userData);
    }

    if (!saveUsers()) return;

    renderUsers();
    closeUserModal();

    alert(editId
        ? "کاربر ویرایش شد."
        : "کاربر جدید ثبت شد."
    );
});

// ویرایش و حذف
get("usersTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    const user = users.find(u => u.id === id);

    if (!user) return;

    if (button.dataset.action === "edit") {

        openUserModal(user);

    } else if (button.dataset.action === "delete") {

        if (user.username === "admin") {
            alert("حساب مدیر اصلی نمونه قابل حذف نیست.");
            return;
        }

        const confirmed = confirm(
            `آیا از حذف کاربر ${user.name} مطمئن هستید؟`
        );

        if (!confirmed) return;

        users = users.filter(u => u.id !== id);

        if (!saveUsers()) return;

        renderUsers();

        alert("کاربر حذف شد.");
    }
});

// جست‌وجو و فیلتر
get("userSearch").addEventListener("input", renderUsers);

get("roleFilter").addEventListener("change", renderUsers);

get("userStatusFilter").addEventListener("change", renderUsers);

// نمایش اولیه
renderUsers();


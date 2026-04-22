import { getUsers, createUser, deleteUser, updateUser } from "./api.js";
import { createUserElement, validateUser, renderUsers } from "./ui.js";
import { state } from "./state.js";


//  DOM elements cache
//  Keeps all required selectors in one place
const DOM = {
    tbody: document.querySelector("[data-tbody-container]"),

    editModal: document.querySelector("[data-edit-modal]"),
    addModal: document.querySelector("[data-add-modal]"),

    searchInput: document.querySelector("[data-search-input]"),

    filterContainer: document.querySelector("[data-filter-container]"),
    sortContainer: document.querySelector("[data-sort-container]"),

    addBtn: document.querySelector("[data-add-btn]"),

    saveBtn: document.querySelector("#save-btn"),
    cancelBtn: document.querySelector("#cancel-btn"),
    deleteBtn: document.querySelector("#delete-btn"),

    addCancelBtn: document.querySelector("[data-add-cancel-btn]"),
    addSaveBtn: document.querySelector("[data-add-save-btn]"),

    filterBtn: document.querySelector("[data-filter-btn]"),
    sortBtn: document.querySelector("[data-sort-btn]"),
};

// UI state variables
let searchValue = "";
let filterValue = "all";
let sortField = "name";

let currentUserId = null;

// Initialize application
// Load users from API and render initial view
export async function init() {
    const users = await getUsers();
    state.users = users;
    renderView();
}

init();


//  Render users list with filtering, searching and sorting
function renderView() {
    let result = [...state.users];

    // Search filter
    if (searchValue) {
        result = result.filter(user =>
            user.name.toLowerCase().includes(searchValue.toLowerCase())
        );
    }

    // Position filter
    if (filterValue !== "all") {
        result = result.filter(user => user.position === filterValue);
    }

    // Sorting logic
    result.sort((a, b) => {
        if (sortField === "activity") {
            return new Date(b.activity) - new Date(a.activity);
        }
        return a[sortField].localeCompare(b[sortField]);
    });

    renderUsers(result);
}

//   Central delete handler
//   Removes user from API and local state
async function handleDeleteUser(id) {
    await deleteUser(id);
    state.users = state.users.filter(user => user.id !== id);
    renderView();
}


// Table event delegation (edit/delete actions)
DOM.tbody.addEventListener("click", async (e) => {
    const row = e.target.closest("tr");

    // Open edit modal
    if (e.target.classList.contains("edit-btn")) {
        currentUserId = row.dataset.id;

        const modal = DOM.editModal;

        modal.classList.add("active");

        modal.querySelector("[data-edit-avatar]").value =
            row.querySelector("[data-user-avatar]").src;

        modal.querySelector("[data-edit-name]").value =
            row.querySelector("[data-user-name]").textContent;

        modal.querySelector("[data-edit-email]").value =
            row.querySelector("[data-user-email]").textContent;

        modal.querySelector("[data-edit-position]").value =
            row.querySelector("[data-user-position]").textContent;
    }

    // Delete user from table
    if (e.target.classList.contains("delete-btn")) {
        currentUserId = row.dataset.id;

        const confirmDelete = confirm("Delete this user?");
        if (!confirmDelete) return;

        await handleDeleteUser(currentUserId);
    }
});


//  Save edited user changes
DOM.saveBtn.addEventListener("click", async () => {
    const modal = DOM.editModal;

    const updatedUser = {
        avatar: modal.querySelector("[data-edit-avatar]").value,
        name: modal.querySelector("[data-edit-name]").value,
        email: modal.querySelector("[data-edit-email]").value,
        position: modal.querySelector("[data-edit-position]").value,
    };

    if (!validateUser(updatedUser, modal)) return;

    await updateUser(currentUserId, updatedUser);

    state.users = state.users.map(user =>
        user.id === currentUserId ? { ...user, ...updatedUser } : user
    );

    modal.classList.remove("active");
    renderView();
});


// Close edit modal
DOM.cancelBtn.addEventListener("click", () => {
    DOM.editModal.classList.remove("active");
});


// Delete user from edit modal
DOM.deleteBtn.addEventListener("click", async () => {
    await handleDeleteUser(currentUserId);
    DOM.editModal.classList.remove("active");
});


// Clear input fields helper
function clearInputs(modal) {
    modal.querySelectorAll("input").forEach(input => {
        input.value = "";
        input.classList.remove("error");
    });

    modal.querySelectorAll(".error-text").forEach(el => el.remove());
}


// Open add modal
DOM.addBtn.addEventListener("click", () => {
    DOM.addModal.classList.add("active");
});


// Close add modal

DOM.addCancelBtn.addEventListener("click", () => {
    DOM.addModal.classList.remove("active");
    clearInputs(DOM.addModal);
});


// Create new user
DOM.addSaveBtn.addEventListener("click", async () => {
    const modal = DOM.addModal;

    const newUser = {
        avatar: modal.querySelector("[data-add-avatar]").value,
        name: modal.querySelector("[data-add-name]").value,
        email: modal.querySelector("[data-add-email]").value,
        position: modal.querySelector("[data-add-position]").value,
    };

    if (!validateUser(newUser, modal)) return;

    const createdUser = await createUser(newUser);

    state.users.push(createdUser);

    modal.classList.remove("active");
    clearInputs(modal);

    renderView();
});


// Search users
DOM.searchInput.addEventListener("input", (e) => {
    searchValue = e.target.value;
    renderView();
});


// Toggle filter dropdown
DOM.filterBtn.addEventListener("click", () => {
    DOM.filterContainer.classList.toggle("active");
});


// Apply filter
document.querySelectorAll("[data-filter-value]").forEach(item => {
    item.addEventListener("click", () => {
        filterValue = item.dataset.filterValue;
        DOM.filterContainer.classList.remove("active");
        renderView();
    });
});


// Toggle sort dropdown
DOM.sortBtn.addEventListener("click", () => {
    DOM.sortContainer.classList.toggle("active");
});


// Apply sorting
document.querySelectorAll("[data-sort-value]").forEach(item => {
    item.addEventListener("click", () => {
        sortField = item.dataset.sortValue;
        DOM.sortContainer.classList.remove("active");
        renderView();
    });
});


// Close modals on ESC
document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    document.querySelectorAll(".modal-overlay.active")
        .forEach(modal => modal.classList.remove("active"));
});


// Close modal on overlay click
document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
            overlay.classList.remove("active");
        }
    });
});


//  Close dropdowns when clicking outside
document.addEventListener("click", (e) => {
    if (!DOM.filterContainer.contains(e.target)) {
        DOM.filterContainer.classList.remove("active");
    }

    if (!DOM.sortContainer.contains(e.target)) {
        DOM.sortContainer.classList.remove("active");
    }
});
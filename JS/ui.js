
//   Create user table row from template
//   Used for rendering a single user in the table

export function createUserElement(user, isNew = false) {
    const template = document.querySelector("[data-user-template]");
    const clone = document.importNode(template.content, true);

    const row = clone.querySelector("tr");
    row.dataset.id = user.id;

    // Highlight newly added user (optional animation state)
    if (isNew) {
        row.classList.add("adding");
    }

    // Fill user avatar
    const avatar = clone.querySelector("[data-user-avatar]");
    avatar.src = user.avatar;

    // Fill user name
    const name = clone.querySelector("[data-user-name]");
    name.textContent = user.name;

    // Fill user email
    const email = clone.querySelector("[data-user-email]");
    email.textContent = user.email;

    // Fill last activity date
    const activity = clone.querySelector("[data-user-activity]");
    activity.textContent = formatDate(user.activity);

    // Fill user position / role
    const position = clone.querySelector("[data-user-position]");
    position.textContent = user.position;

    return clone;
}


function formatDate(dateString) {
    const date = new Date(dateString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

//   Render full users list into table
//   Clears previous content and re-renders all users
export function renderUsers(users) {
    const usersList = document.querySelector("[data-tbody-container]");

    usersList.innerHTML = "";

    // EMPTY STATE
    if (users.length === 0) {
        const row = document.createElement("tr");

        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.textContent = "The user list is empty...";
        cell.style.textAlign = "center";
        cell.style.padding = "20px";
        cell.style.color = "#6b7280";
        cell.style.fontSize = "14px";

        row.appendChild(cell);
        usersList.append(row);
        return;
    }

    // NORMAL RENDER
    users.forEach(user => {
        const userElement = createUserElement(user);
        usersList.append(userElement);
    });
}


//   Validate user form (add/edit modal)
//   Returns boolean and shows inline errors
export function validateUser({ avatar, name, email, position }, modal) {
    let isValid = true;


    // Reset previous validation errors
    const fields = [
        { key: "avatar", selector: "[data-edit-avatar], [data-add-avatar]" },
        { key: "name", selector: "[data-edit-name], [data-add-name]" },
        { key: "email", selector: "[data-edit-email], [data-add-email]" },
        { key: "position", selector: "[data-edit-position], [data-add-position]" },
    ];

    fields.forEach(field => {
        const input = modal.querySelector(field.selector);
        if (!input) return;

        input.classList.remove("error");

        const error = input.parentElement.querySelector(".error-text");
        if (error) error.remove();
    });


    //  Helper for showing validation error
    function showError(input, message) {
        input.classList.add("error");

        const error = document.createElement("div");
        error.className = "error-text";
        error.textContent = message;

        input.parentElement.append(error);
    }


    //  Name validation
    const nameInput = modal.querySelector("[data-edit-name], [data-add-name]");
    if (!name.trim()) {
        showError(nameInput, "Name is required");
        isValid = false;
    } else if (name.length < 2) {
        showError(nameInput, "Name must be at least 2 characters");
        isValid = false;
    }


    //  Email validation
    const emailInput = modal.querySelector("[data-edit-email], [data-add-email]");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
        showError(emailInput, "Email is required");
        isValid = false;
    } else if (!emailRegex.test(email)) {
        showError(emailInput, "Invalid email format");
        isValid = false;
    }


    //  Position validation
    const positionInput = modal.querySelector("[data-edit-position], [data-add-position]");
    if (!position.trim()) {
        showError(positionInput, "Position is required");
        isValid = false;
    }


    //  Avatar URL validation
    const avatarInput = modal.querySelector("[data-edit-avatar], [data-add-avatar]");
    if (avatar && !avatar.startsWith("http")) {
        showError(avatarInput, "Avatar must be a valid URL (http/https)");
        isValid = false;
    }

    return isValid;
}
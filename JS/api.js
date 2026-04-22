
//  Base API endpoint
const URL = "https://69dcaa6284f912a26403f9e4.mockapi.io/users";


//   Generic request handler
//   Wraps fetch with error handling and JSON parsing
export async function request(url, options = {}) {
    try {
        const res = await fetch(url, options);

        // Handle HTTP errors
        if (!res.ok) {
            throw new Error(`Request failed: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.log(error.message);
        throw error;
    }
}


//  Get all users from API
export async function getUsers() {
    return request(URL);
}


//  Update user by ID
export async function updateUser(id, data) {
    return request(`${URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });
}


//  Delete user by ID
export async function deleteUser(id) {
    return request(`${URL}/${id}`, {
        method: "DELETE",
    });
}


//  Create new user
export async function createUser(data) {
    return request(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });
}
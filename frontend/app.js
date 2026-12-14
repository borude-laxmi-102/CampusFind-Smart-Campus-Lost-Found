
const API_URL = "http://localhost:5000/api";

// Browse Items Search Function
function filterItems() {
    let searchValue = document
        .getElementById("searchInput").value.toLowerCase();

    let filterType = document
        .getElementById("filterType").value;

    let items = document.querySelectorAll(".item-card");
    let count = 0;

    items.forEach(function(item) {
        let itemName = item.querySelector("h3")
            .textContent.toLowerCase();

        let itemType = item.getAttribute("data-type");

        let nameMatch = itemName.includes(searchValue);
        let typeMatch =
            filterType === "all" || filterType === itemType;

        if (nameMatch && typeMatch) {
            item.style.display = "block";
            count++;
        } else {
            item.style.display = "none";
        }
    });

    const noResults = document.getElementById("noResults");

    if (noResults) {
        noResults.style.display = count === 0 ? "block" : "none";
    }
}

// Get all items from Backend
async function loadItems() {
    try {
        const response = await fetch(`${API_URL}/items`);
        const items = await response.json();

        console.log("Items loaded:", items);
        return items;
    } catch (error) {
        console.error("Error loading items:", error);
    }
}

// User Registration
async function registerUser(event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Check Password
    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
                email,
                phone,
                password
            })
        });

        const data = await response.json();
        alert(data.message);

        if (response.ok) {
            window.location.href = "login.html";
        }

    } catch (error) {
        alert("Server connection failed!");
    }
}


// User Login
async function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            localStorage.setItem("token", data.token);
            window.location.href = "dashboard.html";
        }

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}



async function loadDashboard() {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Get User Profile
        const profileResponse = await fetch(`${API_URL}/users/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            alert("Please login again!");
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        document.getElementById("welcomeMessage").textContent =
            `Welcome, ${profileData.user.fullName}!`;

        // Get My Reports
        const response = await fetch(`${API_URL}/items/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const items = await response.json();

        if (!response.ok) {
            throw new Error(items.message || "Could not load reports");
        }

        // Statistics
        const total = items.length;
        const lost = items.filter(item => item.type === "lost").length;
        const found = items.filter(item => item.type === "found").length;
        const resolved = items.filter(item => item.status === "claimed").length;

        document.getElementById("totalReports").textContent = total;
        document.getElementById("lostItems").textContent = lost;
        document.getElementById("foundItems").textContent = found;
        document.getElementById("resolvedItems").textContent = resolved;

        // Display My Reports
        const table = document.getElementById("reportsTable");

        if (items.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="4">No reports found.</td>
                </tr>
            `;
            return;
        }

        table.innerHTML = items.map(item => `
            <tr>
                <td>${item.title}</td>
                <td>${item.type}</td>
                <td>${new Date(item.createdAt).toLocaleDateString()}</td>
                <td>${item.status}</td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Dashboard Error:", error);
        alert("Could not load dashboard reports!");
    }
}

function logoutUser() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

if (window.location.pathname.endsWith("dashboard.html")) {
    loadDashboard();
}


async function reportLost(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const title = document.getElementById("itemName").value;
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;
    const location = document.getElementById("location").value;

    try {
        const response = await fetch(`${API_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title,
                category,
                description,
                location,
                type: "lost"
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Lost Item Report Submitted Successfully!");
            document.getElementById("lostForm").reset();
            window.location.href = "dashboard.html";
        } else {
            alert(data.message || "Report submission failed!");
        }

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}


async function reportFound(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const title = document.getElementById("itemName").value;
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;
    const location = document.getElementById("location").value;

    try {
        const response = await fetch(`${API_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title,
                category,
                description,
                location,
                type: "found"
            })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Found Item Report Submitted Successfully!");
            document.getElementById("foundForm").reset();
            window.location.href = "dashboard.html";
        } else {
            alert(data.message || "Report submission failed!");
        }

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}


// Load items from MongoDB
async function loadBrowseItems() {
    const container = document.getElementById("itemsContainer");

    if (!container) return;

    try {
        const response = await fetch(`${API_URL}/items`);

        if (!response.ok) {
            throw new Error("Unable to load items");
        }

        const data = await response.json();

        const items = Array.isArray(data)
            ? data
            : (data.items || data.results || []);

        displayBrowseItems(items);

    } catch (error) {
        console.error("Browse Items Error:", error);
        container.textContent = "Unable to load items. Please try again.";
    }
}


// Display items on page
function displayBrowseItems(items) {
    const container = document.getElementById("itemsContainer");
    const noResults = document.getElementById("noResults");

    if (!container) return;

    container.replaceChildren();

    if (items.length === 0) {
        noResults.style.display = "block";
        return;
    }

    noResults.style.display = "none";

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const image = document.createElement("div");
        image.className = "item-image";
        image.textContent = "📦";

        const title = document.createElement("h3");
        title.textContent = item.title || "Untitled Item";

        const category = document.createElement("p");
        category.textContent = "Category: " + (item.category || "Other");

        const location = document.createElement("p");
        location.textContent = "Location: " + (item.location || "Not specified");

        const status = document.createElement("span");
        status.className = item.type === "lost" ? "lost-status" : "found-status";
        status.textContent = item.type === "lost" ? "Lost" : "Found";

        const details = document.createElement("a");
        details.href = `item-details.html?id=${encodeURIComponent(item._id)}`;
        details.textContent = "View Details";

        card.append(image, title, category, location, status, details);
        container.appendChild(card);
    });
}


// Search and filter items using backend API
async function filterItems() {
    const keyword = document.getElementById("searchInput").value.trim();
    const type = document.getElementById("filterType").value;

    const params = new URLSearchParams();

    if (keyword) {
        params.append("keyword", keyword);
    }

    if (type !== "all") {
        params.append("type", type);
    }

    const container = document.getElementById("itemsContainer");
    container.textContent = "Searching items...";

    try {
        const response = await fetch(`${API_URL}/items/search?${params.toString()}`);

        if (!response.ok) {
            throw new Error("Search failed");
        }

        const data = await response.json();

        const items = Array.isArray(data)
            ? data
            : (data.items || data.results || []);

        displayBrowseItems(items);

    } catch (error) {
        console.error("Search Error:", error);
        container.textContent = "Unable to search items. Please try again.";
    }
}


// Automatically load items on Browse Items page
if (window.location.pathname.endsWith("browse-items.html")) {
    loadBrowseItems();
}


// Load selected item details from MongoDB
async function loadItemDetails() {

    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("id");

    if (!itemId) {
        document.getElementById("detailTitle").textContent =
            "Item ID not found!";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/items/${encodeURIComponent(itemId)}`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Item not found");
        }

        const item = data.item || data;

        document.getElementById("detailTitle").textContent =
            item.title || "Not available";

        document.getElementById("detailCategory").textContent =
            item.category || "Not available";

        document.getElementById("detailDescription").textContent =
            item.description || "Not available";

        document.getElementById("detailType").textContent =
            item.type || "Not available";

        document.getElementById("detailDate").textContent =
            item.createdAt
                ? new Date(item.createdAt).toLocaleDateString()
                : "Not available";

        document.getElementById("detailLocation").textContent =
            item.location || "Not available";

        const status = document.getElementById("detailStatus");
        status.textContent = item.status || item.type || "Active";

        status.className =
            item.status === "claimed"
                ? "found-status"
                : item.type === "lost"
                    ? "lost-status"
                    : "found-status";

        document.getElementById("detailsImage").textContent = "📦";

        const claimButton = document.getElementById("claimButton");

        if (item.status === "claimed") {
            claimButton.disabled = true;
            claimButton.textContent = "Already Claimed";
        }

    } catch (error) {
        console.error("Item Details Error:", error);

        document.getElementById("detailTitle").textContent =
            "Unable to load item details.";

        document.getElementById("detailDescription").textContent =
            error.message;
    }
}


// Start loading item details
if (window.location.pathname.endsWith("item-details.html")) {
    loadItemDetails();
}


async function claimItem() {

    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("id");

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    if (!itemId) {
        alert("Item ID not found!");
        return;
    }

    const confirmClaim = confirm("Do you want to claim this item?");

    if (!confirmClaim) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/items/${encodeURIComponent(itemId)}/claim`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            loadItemDetails();
        }

    } catch (error) {
        console.error("Claim Error:", error);
        alert("Server connection failed!");
    }
}


async function loadAdminDashboard() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/admin/dashboard`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Admin access denied!");
            return;
        }

        document.getElementById("adminTotalUsers").textContent =
            data.totalUsers;

        document.getElementById("adminTotalItems").textContent =
            data.totalItems;

        document.getElementById("adminActiveItems").textContent =
            data.activeItems;

        document.getElementById("adminResolvedItems").textContent =
            data.resolvedItems;

        const table = document.getElementById("adminItemsTable");
        table.replaceChildren();

        if (data.items.length === 0) {
            const row = table.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 4;
            cell.textContent = "No items found.";
            return;
        }

        data.items.forEach(item => {
            const row = table.insertRow();

            row.insertCell().textContent = item.title;
            row.insertCell().textContent = item.type;
            row.insertCell().textContent = item.status;
            row.insertCell().textContent = item.location;
        });

    } catch (error) {
        console.error(error);
        alert("Server connection failed!");
    }
}

if (window.location.pathname.endsWith("admin.html")) {
    loadAdminDashboard();
}

// ========== USERS & SECURITY ==========
function getUsers() {
  let users = localStorage.getItem("sims_users");
  return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
  localStorage.setItem("sims_users", JSON.stringify(users));
}

function isStrongPassword(password) {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
  return true;
}

function signup() {
  let signupUser = document.getElementById("signupUser");
  let signupPass = document.getElementById("signupPass");
  if (!signupUser || !signupPass) return;

  let username = signupUser.value.trim();
  let password = signupPass.value;

  if (username === "" || password === "") {
    alert("❌ Please fill in both username and password.");
    return;
  }

  let users = getUsers();
  let userExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());

  if (userExists) {
    alert("❌ Username already taken.");
    return;
  }

  if (!isStrongPassword(password)) {
    alert("❌ Password must be at least 8 characters long, contain uppercase, lowercase, and a special character.");
    return;
  }

  users.push({ username, password });
  saveUsers(users);
  alert("✅ Registration successful! Directing to login.");
  location.href = "index.html";
}

function login() {
  let loginUser = document.getElementById("loginUser");
  let loginPass = document.getElementById("loginPass");
  if (!loginUser || !loginPass) return;

  let username = loginUser.value.trim();
  let password = loginPass.value;

  let users = getUsers();
  let user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

  if (user) {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("loggedInUser", user.username);
    location.href = "dashboard.html";
  } else {
    alert("❌ Invalid credentials.");
  }
}

function checkAuth() {
  if (localStorage.getItem("loggedIn") !== "true") {
    location.href = "index.html";
  }
  const userDisplay = document.getElementById("userDisplay");
  if (userDisplay) {
    userDisplay.innerText = localStorage.getItem("loggedInUser") || "Store Owner";
  }
}

function logout() {
  localStorage.removeItem("loggedInUser");
  localStorage.setItem("loggedIn", "false");
  location.href = "index.html";
}

function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.classList.toggle("collapsed");
}

// ========== SHARED DATABASE LAYER ==========
function getInventory() {
    // FIX 1: Ensure both get and save use the same key
    const data = localStorage.getItem('sims_inventory');
    return data ? JSON.parse(data) : [];
}

function saveInventory(inventory) {
    localStorage.setItem("sims_inventory", JSON.stringify(inventory));
}

// In script.js - Ensure this looks like this:
function recordMovement(productId, productName, type, quantity, notes) {
  const movements = JSON.parse(localStorage.getItem('sims_movements') || '[]');
  movements.push({
    productId: productId,
    productName: productName,
    type: type, 
    quantity: parseInt(quantity),
    // Use ISO string to ensure consistent YYYY-MM-DD format
    date: document.getElementById('transactionDate').value, 
    notes: notes
  });
  localStorage.setItem('sims_movements', JSON.stringify(movements));
}

function getRecentMovements(limit = 5) {
    const movements = JSON.parse(localStorage.getItem('sims_movements') || '[]');
    return movements.slice(0, limit);
}

function getProductStatus(product) {
    const today = new Date(); today.setHours(0,0,0,0);
    // FIX 3: Ensure we are passing a valid date string
    const expiry = new Date(product.expiryDate);
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    
    if (isNaN(diffDays)) return { text: "Invalid", class: "status-expired", days: 0 };
    if (diffDays < 0) return { text: "Expired", class: "status-expired", days: diffDays };
    if (diffDays <= 7) return { text: "Expiring Soon", class: "status-expiring", days: diffDays };
    return { text: "Good", class: "status-good", days: diffDays };
}
const users = JSON.parse(localStorage.getItem("users")) || [];
let loggedUser = JSON.parse(localStorage.getItem("loggedUser")) || null;

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

function saveSession() {
  localStorage.setItem("loggedUser", JSON.stringify(loggedUser));
}


const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const modeSelect = document.getElementById("mode");
const roleSelect = document.getElementById("role");

const registerBtn = document.getElementById("registerBtn");
const loginBtn = document.getElementById("loginBtn");
const clearBtn = document.getElementById("clearBtn");

const usersTableBody = document.getElementById("usersTableBody");
const messageBox = document.getElementById("message");

const sessionInfo = document.getElementById("sessionInfo");
const protectedResult = document.getElementById("protectedResult");

const adminAreaBtn = document.getElementById("adminAreaBtn");
const teacherAreaBtn = document.getElementById("teacherAreaBtn");
const studentAreaBtn = document.getElementById("studentAreaBtn");
const logoutBtn = document.getElementById("logoutBtn");

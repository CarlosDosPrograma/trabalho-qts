const users = [];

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

let loggedUser = null;

function showMessage(text, type = "success") {
  messageBox.textContent = text;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

function showProtectedMessage(text, type = "success") {
  protectedResult.textContent = text;
  protectedResult.className = `message show ${type}`;
}

function getModeLabel(mode) {
  switch (mode) {
    case "plain":
      return "Texto puro";
    case "sha256":
      return "SHA-256 sem salt";
    case "pbkdf2":
      return "PBKDF2 com salt";
    default:
      return mode;
  }
}

function getRoleLabel(role) {
  switch (role) {
    case "admin":
      return "Admin";
    case "professor":
      return "Professor";
    case "aluno":
      return "Aluno";
    default:
      return role;
  }
}

function sanitize(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderUsers() {
  if (users.length === 0) {
    usersTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty">Nenhum usuário cadastrado.</td>
      </tr>
    `;
    return;
  }

  usersTableBody.innerHTML = users
    .map((user) => {
      const saltText = user.salt ? `<code>${sanitize(user.salt)}</code>` : "—";

      return `
        <tr>
          <td>${sanitize(user.username)}</td>
          <td>${sanitize(getRoleLabel(user.role))}</td>
          <td>${sanitize(getModeLabel(user.mode))}</td>
          <td>${saltText}</td>
          <td><code>${sanitize(user.storedValue)}</code></td>
        </tr>
      `;
    })
    .join("");
}

function getFormData() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const mode = modeSelect.value;
  const role = roleSelect.value;

  return { username, password, mode, role };
}

function validateForm(username, password) {
  if (!username || !password) {
    showMessage("Preencha usuário e senha antes de continuar.", "error");
    return false;
  }

  return true;
}

function bufferToHex(buffer) {
  const bytes = new Uint8Array(buffer);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);

  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return bufferToHex(hashBuffer);
}

function generateSalt(length = 16) {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);

  return Array.from(array)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function pbkdf2Hash(password, salt, iterations = 100000, hash = "SHA-256") {
  const encoder = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations,
      hash,
    },
    keyMaterial,
    256
  );

  return bufferToHex(derivedBits);
}

async function buildStoredCredentials(password, mode) {
  if (mode === "plain") {
    return {
      storedValue: password,
      salt: null,
    };
  }

  if (mode === "sha256") {
    return {
      storedValue: await sha256(password),
      salt: null,
    };
  }

  if (mode === "pbkdf2") {
    const salt = generateSalt();
    const storedValue = await pbkdf2Hash(password, salt);

    return {
      storedValue,
      salt,
    };
  }

  throw new Error("Modo inválido.");
}

async function verifyPassword(user, password) {
  if (user.mode === "plain") {
    return user.storedValue === password;
  }

  if (user.mode === "sha256") {
    const hashedPassword = await sha256(password);
    return user.storedValue === hashedPassword;
  }

  if (user.mode === "pbkdf2") {
    const hashedPassword = await pbkdf2Hash(password, user.salt);
    return user.storedValue === hashedPassword;
  }

  return false;
}

function updateSessionInfo() {
  if (!loggedUser) {
    sessionInfo.textContent = "Nenhum usuário logado.";
    return;
  }

  sessionInfo.textContent = `Usuário logado: ${loggedUser.username} | Perfil: ${getRoleLabel(
    loggedUser.role
  )}`;
}

async function register() {
  clearMessage();

  const { username, password, mode, role } = getFormData();

  if (!validateForm(username, password)) {
    return;
  }

  const existingUser = users.find((user) => user.username === username);

  if (existingUser) {
    showMessage("Já existe um usuário com esse nome.", "warning");
    return;
  }

  try {
    const credentials = await buildStoredCredentials(password, mode);

    users.push({
      username,
      role,
      mode,
      salt: credentials.salt,
      storedValue: credentials.storedValue,
    });

    renderUsers();

    if (mode === "plain") {
      showMessage(
        "Usuário cadastrado em TEXTO PURO. Use este caso apenas para demonstrar o erro.",
        "warning"
      );
    } else if (mode === "sha256") {
      showMessage(
        "Usuário cadastrado com SHA-256 sem salt. Melhor que texto puro, mas inadequado para senhas.",
        "warning"
      );
    } else {
      showMessage(
        "Usuário cadastrado com PBKDF2 + salt. Esta é a abordagem mais segura deste exemplo.",
        "success"
      );
    }
  } catch (error) {
    showMessage(`Erro ao cadastrar: ${error.message}`, "error");
  }
}

async function login() {
  clearMessage();

  const { username, password } = getFormData();

  if (!validateForm(username, password)) {
    return;
  }

  const user = users.find((item) => item.username === username);

  if (!user) {
    showMessage("Usuário não encontrado.", "error");
    return;
  }

  try {
    const isValid = await verifyPassword(user, password);

    if (isValid) {
      loggedUser = user;
      updateSessionInfo();

      showMessage(
        `Login realizado com sucesso. Usuário: ${user.username}. Perfil: ${getRoleLabel(
          user.role
        )}.`,
        "success"
      );
    } else {
      showMessage("Senha incorreta.", "error");
    }
  } catch (error) {
    showMessage(`Erro ao realizar login: ${error.message}`, "error");
  }
}

function checkAccess(requiredRole) {
  if (!loggedUser) {
    showProtectedMessage("Acesso negado. Faça login primeiro.", "error");
    return;
  }

  if (loggedUser.role !== requiredRole) {
    showProtectedMessage(
      `Acesso negado. Esta área exige o perfil: ${getRoleLabel(requiredRole)}.`,
      "error"
    );
    return;
  }

  showProtectedMessage(
    `Acesso permitido. Bem-vindo à área de ${getRoleLabel(requiredRole)}, ${
      loggedUser.username
    }.`,
    "success"
  );
}

function logout() {
  loggedUser = null;
  updateSessionInfo();

  showProtectedMessage("Usuário saiu do sistema.", "warning");
}

function clearUsers() {
  users.length = 0;
  loggedUser = null;

  renderUsers();
  updateSessionInfo();
  clearMessage();

  showProtectedMessage("Banco de usuários simulado foi limpo.", "warning");
}

registerBtn.addEventListener("click", register);
loginBtn.addEventListener("click", login);
clearBtn.addEventListener("click", clearUsers);

adminAreaBtn.addEventListener("click", () => checkAccess("admin"));
teacherAreaBtn.addEventListener("click", () => checkAccess("professor"));
studentAreaBtn.addEventListener("click", () => checkAccess("aluno"));
logoutBtn.addEventListener("click", logout);

renderUsers();
updateSessionInfo();
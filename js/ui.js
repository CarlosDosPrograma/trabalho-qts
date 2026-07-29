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

// Pega os dados digitados no formulário
function getFormData() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const mode = modeSelect.value;
  const role = roleSelect.value;

  return { username, password, mode, role };
}

// Valida se o usuário e senha seguem as regras exigidas
function validateForm(username, password) {
  if (!username || !password) {
    showMessage("Preencha usuário e senha antes de continuar.", "error");
    return false;
  }

  if (password.length < 8) {
    showMessage("A senha deve conter pelo menos 8 caracteres.", "error");
    return false;
  }

  const hasNumber = /[0-9]/.test(password);
  if (!hasNumber) {
    showMessage("A senha deve conter pelo menos um número.", "error");
    return false;
  }

  const hasSpecialChar = /[áéíóúãõçâêôà@#$!%*?&]/.test(password);
  if (!hasSpecialChar) {
    showMessage("A senha deve conter pelo menos 1 caracter especial.", "error");
    return false;
  }

  return true;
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

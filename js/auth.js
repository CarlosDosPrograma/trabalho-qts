let tries = 3;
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
    saveUsers();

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
      saveSession();
      updateSessionInfo();

      showMessage(
        `Login realizado com sucesso. Usuário: ${user.username}. Perfil: ${getRoleLabel(
          user.role
        )}.`,
        "success"
      );
    } else {
      tries = tries - 1;
      showMessage("Senha incorreta.", "error");
    }
    if (tries === 0) {
      const blockSeconds = 5;
      showMessage(`Número máximo de tentativas excedido. Bloqueado por ${blockSeconds} segundos.`, "error");

      // Desabilita o botão para impedir novos cliques
      if (typeof loginBtn !== 'undefined') loginBtn.disabled = true;

      // Pausa a execução da função assíncrona por 'n' segundos
      await new Promise(resolve => setTimeout(resolve, blockSeconds * 1000));

      // Restaura as tentativas e o botão
      tries = 3;
      if (typeof loginBtn !== 'undefined') loginBtn.disabled = false;
      showMessage("Desbloqueado! Tente novamente.", "success");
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
    `Acesso permitido. Bem-vindo à área de ${getRoleLabel(requiredRole)}, ${loggedUser.username
    }.`,
    "success"
  );
}

function logout() {
  loggedUser = null;
  saveSession();
  updateSessionInfo();

  showProtectedMessage("Usuário saiu do sistema.", "warning");
}

function clearUsers() {
  users.length = 0;
  loggedUser = null;
  saveUsers();
  saveSession();

  renderUsers();
  updateSessionInfo();
  clearMessage();

  showProtectedMessage("Banco de usuários simulado foi limpo.", "warning");
}

function logoutPerIncative() {
  let timeout = 120 * 1000;
  if (new Date().getTime() - loggedUser.lastActivity > timeout) {
    logout();
    showProtectedMessage("Usuário inativo.", "warning");
  }
}
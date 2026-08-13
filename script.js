const users = [];
const reports = [];

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const modeSelect = document.getElementById("mode");
const roleSelect = document.getElementById("role");
const subjectSelect = document.getElementById("subjectAluno");
const selectSubjectAluno = document.getElementById("selectSubjectAluno");

const reportDate = document.getElementById("reportDate");
const reportTitle = document.getElementById("reportTitle");
const reportText = document.getElementById("reportText");

const registerBtn = document.getElementById("registerBtn");
const loginBtn = document.getElementById("loginBtn");
const clearBtn = document.getElementById("clearBtn");
const gradeBtn = document.getElementById("gradeBtn");
const showGradeBtn = document.getElementById("showGradeBtn");
const reportBtn = document.getElementById("reportBtn");
const showReportBtn = document.getElementById("showReportBtn");

const usersTableBody = document.getElementById("usersTableBody");
const messageBox = document.getElementById("message");
const panelCustom = document.getElementById("panelCustom");
const selectStudent = document.getElementById("gradeAluno");

const sessionInfo = document.getElementById("sessionInfo");
const protectedResult = document.getElementById("protectedResult");
const resultRoleProfessor = document.getElementById("resultRoleProfessor");
const resultRoleAluno = document.getElementById("resultRoleAluno");
const resultRoleCoordenador = document.getElementById("resultRoleCoordenador");

const schoolGrade = document.getElementById("gradeMessage");

const n1= document.getElementById("n1");
const n2= document.getElementById("n2");
const n3= document.getElementById("n3");
const n4= document.getElementById("n4");


const adminAreaBtn = document.getElementById("adminAreaBtn");
const teacherAreaBtn = document.getElementById("teacherAreaBtn");
const studentAreaBtn = document.getElementById("studentAreaBtn");
const coordenadorAreaBtn = document.getElementById("coordenadorAreaBtn");

const logoutBtn = document.getElementById("logoutBtn");
let userActive = true;

let loggedUser = null;
let aux = 0;

let positionX = null;
let positionY = null;
let lastPositionY = null;
let lastPositionX = null;
let timer = null;


function showMessage(text, type = "success") {
  messageBox.textContent = text;
  messageBox.className = `message show ${type}`;
}

function showGradeMessage(text, type = "success") {
  schoolGrade.textContent = text;
  schoolGrade.className = `message show ${type}`;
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
    case "coordenador":
      return "Coordenador";
    default:
      return role;
  }
}

function panelControl(role){
  switch(role){
    case "aluno":
      panelCustom.classList.add('hidden')
      break;
    case "professor":
      panelCustom.classList.add('hidden')
      break;
    case "coordenador":
      panelCustom.classList.add('hidden')
      break;
    default:
      panelCustom.classList.remove('hidden')
  }
}

function loadStudents(role, username){
     selectStudent.innerHTML = users
     .filter(user => user.role === "aluno")
     .map((user) => `
            <option>
              ${sanitize(user.username)}
            </option>
     `)
     .join(""); 
  
}

function calculateGrade() {
  log(loggedUser, "Lançou Nota");

  let nota = [
    Number(n1.value),
    Number(n2.value),
    Number(n3.value),
    Number(n4.value)]
  for (let i =0; i < nota.length; i++){
    if(nota[i] < 0 || nota[i] > 10){
      showGradeMessage(`O valor dos campos deve estar entre 1 e 10`, "error");
      return;
    }
  }
  
  const media =
    (Number(n1.value) +
     Number(n2.value) +
     Number(n3.value) +
     Number(n4.value)) / 4;

    if(media >= 7){
     showGradeMessage(`Média: ${sanitize(media)} - Alto Desempenho`, "success");
    } else if (media >= 5){
     showGradeMessage(`Média: ${sanitize(media)} - Alerta`, "warning");
    } else if (media >= 0) {
     showGradeMessage(`Média: ${sanitize(media)} - Reprovado`, "error");
    } else {
     showGradeMessage(`Error`, "error");
    }

  const alunoSelecionado = selectStudent.value;
  const aluno = users.find(
    user => user.username === alunoSelecionado
  );
  const materia = subjectSelect.value;

  if (aluno) {
    aluno.grades[materia] = {
      n1: Number(n1.value),
      n2: Number(n2.value),
      n3: Number(n3.value),
      n4: Number(n4.value),
      media
    };
  }
}

function showGrade(){
   
   const materia = selectSubjectAluno.value;
   const dadosMateria = loggedUser.grades[materia];

    if (!dadosMateria) {
    showProtectedMessage(
      "Nenhuma nota encontrada para essa matéria.",
      "warning"
    );
    return;
  }

  protectedResult.innerHTML = `
    <strong>${materia}</strong><br>
    N1: ${dadosMateria.n1}<br>
    N2: ${dadosMateria.n2}<br>
    N3: ${dadosMateria.n3}<br>
    N4: ${dadosMateria.n4}<br>
    Média: ${dadosMateria.media}
  `;

  protectedResult.className = "message show success";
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

function getReportData() {
  const rDate = reportDate.value.trim();
  const rText = reportText.value.trim();
  const rTitle = reportTitle.value.trim();

  return { rDate, rText, rTitle};
}

function createReport(){

  const { rDate, rText, rTitle } = getReportData();

  reports.push({
    date: rDate,
    title: rTitle,
    text: rText,
    author: loggedUser.username
  });

  showMessage("Relatório enviado.", "success");
}

function validateReport(rDate, rText, rTitle) {
  if (!rDate || !rText || !rTitle) {
    showMessage("Preencha a data, titulo e relatório antes de continuar.", "error");
    return false;
  }

  return true;
}

function showAllReports() {
  if (reports.length === 0) {
    showProtectedMessage(
      "Nenhum relatório encontrado.",
      "warning"
    );
    return;
  }

  protectedResult.innerHTML = reports
    .map(
      (report) => `
        <div class="field">
          <strong>${report.date}</strong><br>
          Título: ${report.title}<br>
          Conteúdo: ${report.text}<br>
          Autor: ${report.author}
          <hr>
        </div>
      `
    )
    .join("");

  protectedResult.className = "message show success";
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

async function checkLogin(){
  const { username, password} = getFormData();
  if (!validateForm(username, password)) {
    return;
  }
  if(usernameInput && passwordInput){
    sanitize(usernameInput && passwordInput)
  } else {
    showMessage("Erro")
  }
}

function log(user, action) {
    const date = new Date();
    console.log(user.username);
    console.log(`Ação: ${action} `);
    console.log(date.toLocaleDateString("pt-BR"));
    console.log(date.toLocaleTimeString("pt-BR"));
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

function validatePassword(password){
  const hasSpecialChar = /[áéíóúãõçâêôà@#$!%*?&]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  if(password.length < 8){
    showMessage("A senha deve conter pelo menos 8 caracteres", "error");
    return false;
  }

  if(!hasNumber){
    showMessage("A senha deve conter pelo menos um número.", "error");
    return false;
  }

  if(!hasSpecialChar){
    showMessage("A senha deve conter pelo menos um caractere especial", "error");
    return false;
  }

  console.log("esta funcionando")
  return true;
}

function loginControl(seconds){
  aux = 0;
  
  usernameInput.disabled = true;
  passwordInput.disabled = true;

  showMessage("Voce realizou muitas tentativas, tente novamente após 30 segundos", "error");

  setTimeout(() => {
      usernameInput.disabled = false;
      passwordInput.disabled = false;
    
  }, seconds * 1000);
}
async function register() {
  clearMessage();

  const { username, password, mode, role } = getFormData();

  if (!validateForm(username, password)) {
    return;
  }

  if(!validatePassword(password)){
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
      grades: {},
    });
    log(users[users.length - 1], "Cadastrar");
    renderUsers();
    loadStudents();
  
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
      log(loggedUser, "Logar");
      aux = 0;
      updateSessionInfo();
      panelControl(user.role);
      

      showMessage(
        `Login realizado com sucesso. Usuário: ${user.username}. Perfil: ${getRoleLabel(
          user.role
        )}.`,
        "success"
      );
    } else {

      aux++;

      if(aux >= 3){
        loginControl(30);
      } else {
        showMessage("Senha incorreta.", "error");
      }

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

  if (requiredRole === "professor") {
    resultRoleProfessor.classList.remove("hidden");
  }
  if (requiredRole === "coordenador"){
    resultRoleCoordenador.classList.remove("hidden");
  }
  if (requiredRole === "aluno"){
    resultRoleAluno.classList.remove("hidden");
  }

  showProtectedMessage(
    `Acesso permitido. Bem-vindo à área de ${getRoleLabel(requiredRole)}, ${
      loggedUser.username
    }.`,
    "success"
  );
}

function logout() {
  if(loggedUser){
    log(loggedUser, "Logout");
  }

  loggedUser = null;
  updateSessionInfo();

  resultRoleAluno.classList.add("hidden");
  resultRoleProfessor.classList.add("hidden");
  resultRoleCoordenador.classList.add("hidden");
  panelCustom.classList.remove("hidden");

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


if(loggedUser){
document.addEventListener("mousemove", (event) => {
  positionX = event.clientX
  positionY = event.clientY
})

  setInterval(() => {
   const changePosition = (positionX !== lastPositionX || positionY !== lastPositionY)
   if(changePosition){
    userActive = true;
    console.log("timer iniciado")
    lastPositionX = positionX
    lastPositionY = positionY
    if(timer){
      clearTimeout(timer);
      timer = null;
    }
   } else {
    if(userActive){
      userActive = false;
      timer = setTimeout(logout, 10000);
      showMessage("Timer Iniciado", "warning");
    }
   }
  }, 5000)
}


registerBtn.addEventListener("click", register);
loginBtn.addEventListener("click", login);
clearBtn.addEventListener("click", clearUsers);

adminAreaBtn.addEventListener("click", () => checkAccess("admin"));
teacherAreaBtn.addEventListener("click", () => checkAccess("professor"));
studentAreaBtn.addEventListener("click", () => checkAccess("aluno"));
coordenadorAreaBtn.addEventListener("click", () => checkAccess("coordenador"));
gradeBtn.addEventListener("click", calculateGrade);
showGradeBtn.addEventListener("click", showGrade);
reportBtn.addEventListener("click", createReport);
showReportBtn.addEventListener("click", showAllReports);

logoutBtn.addEventListener("click", logout);

renderUsers();
updateSessionInfo();
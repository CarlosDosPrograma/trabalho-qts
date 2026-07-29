let users = JSON.parse(localStorage.getItem("users")) || [];
let loggedUser = JSON.parse(localStorage.getItem("loggedUser")) || null;


if (!loggedUser || loggedUser.role !== "professor") {
  alert("Acesso negado. Apenas professores podem acessar esta página.");
  window.location.href = "index.html";
}


const studentsTableBody = document.getElementById("studentsTableBody");
const gradeFormContainer = document.getElementById("gradeFormContainer");
const selectedStudentName = document.getElementById("selectedStudentName");
const gradeInput1 = document.getElementById("gradeInput1");
const gradeInput2 = document.getElementById("gradeInput2");
const gradeInput3 = document.getElementById("gradeInput3");
const gradeInput4 = document.getElementById("gradeInput4");
const saveGradeBtn = document.getElementById("saveGradeBtn");
const cancelGradeBtn = document.getElementById("cancelGradeBtn");
const teacherMessage = document.getElementById("teacherMessage");
const backBtn = document.getElementById("backBtn");

let studentToGrade = null;

function sanitize(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showMessage(text, type = "success") {
  teacherMessage.textContent = text;
  teacherMessage.className = `message show ${type}`;
}

function clearMessage() {
  teacherMessage.textContent = "";
  teacherMessage.className = "message";
}

function renderStudents() {
  const students = users.filter((user) => user.role === "aluno");

  if (students.length === 0) {
    studentsTableBody.innerHTML = `
      <tr>
        <td colspan="3" class="empty">Nenhum aluno cadastrado no sistema.</td>
      </tr>
    `;
    return;
  }

  studentsTableBody.innerHTML = students
    .map((student, index) => {
      const media = student.average !== undefined ? student.average.toFixed(1) : "Sem nota";
      const notasDesc = student.grades ? `[${student.grades.join(", ")}]` : "";
      
      return `
        <tr>
          <td>${sanitize(student.username)}</td>
          <td>${sanitize(media)} ${notasDesc}</td>
          <td>
            <button onclick="openGradeForm('${sanitize(student.username)}')">Lançar Notas</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

window.openGradeForm = function (username) {
  clearMessage();
  studentToGrade = username;
  selectedStudentName.textContent = username;
  
  const studentObj = users.find(u => u.username === username);
  if (studentObj && studentObj.grades) {
    gradeInput1.value = studentObj.grades[0] !== undefined ? studentObj.grades[0] : "";
    gradeInput2.value = studentObj.grades[1] !== undefined ? studentObj.grades[1] : "";
    gradeInput3.value = studentObj.grades[2] !== undefined ? studentObj.grades[2] : "";
    gradeInput4.value = studentObj.grades[3] !== undefined ? studentObj.grades[3] : "";
  } else {
    gradeInput1.value = "";
    gradeInput2.value = "";
    gradeInput3.value = "";
    gradeInput4.value = "";
  }
  
  gradeFormContainer.style.display = "block";
};

saveGradeBtn.addEventListener("click", () => {
  if (!studentToGrade) return;

  const n1 = parseFloat(gradeInput1.value) || 0;
  const n2 = parseFloat(gradeInput2.value) || 0;
  const n3 = parseFloat(gradeInput3.value) || 0;
  const n4 = parseFloat(gradeInput4.value) || 0;

  const valid = [n1, n2, n3, n4].every(n => n >= 0 && n <= 10);
  if (!valid) {
    showMessage("Por favor, digite notas válidas entre 0 e 10.", "error");
    return;
  }

  const average = (n1 + n2 + n3 + n4) / 4;

  const studentIndex = users.findIndex(u => u.username === studentToGrade);
  if (studentIndex !== -1) {
    users[studentIndex].grades = [n1, n2, n3, n4];
    users[studentIndex].average = average;
    
    localStorage.setItem("users", JSON.stringify(users));
    
    showMessage(`Notas salvas! Média: ${average.toFixed(1)} para ${studentToGrade}.`, "success");
    gradeFormContainer.style.display = "none";
    studentToGrade = null;
    
    renderStudents();
  } else {
    showMessage("Erro: Aluno não encontrado.", "error");
  }
});

cancelGradeBtn.addEventListener("click", () => {
  clearMessage();
  gradeFormContainer.style.display = "none";
  studentToGrade = null;
});

backBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

renderStudents();

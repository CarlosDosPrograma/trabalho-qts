let users = JSON.parse(localStorage.getItem("users")) || [];
let loggedUser = JSON.parse(localStorage.getItem("loggedUser")) || null;

if (!loggedUser || loggedUser.role !== "aluno") {
  alert("Acesso negado. Apenas alunos podem acessar esta página.");
  window.location.href = "index.html";
}

const studentData = users.find(u => u.username === loggedUser.username);

const welcomeStudent = document.getElementById("welcomeStudent");
const gradeCard = document.getElementById("gradeCard");
const noGradeCard = document.getElementById("noGradeCard");
const gradesList = document.getElementById("gradesList");
const studentAverage = document.getElementById("studentAverage");
const studentStatus = document.getElementById("studentStatus");
const backBtn = document.getElementById("backBtn");

welcomeStudent.textContent = `Bem-vindo(a), ${studentData.username}`;

if (studentData && studentData.grades && studentData.average !== undefined) {
  noGradeCard.style.display = "none";
  gradeCard.style.display = "block";
  
  gradesList.innerHTML = studentData.grades.map((nota, i) => {
    return `<li><strong>Nota ${i + 1}:</strong> ${nota.toFixed(1)}</li>`;
  }).join("");
  
  const media = studentData.average.toFixed(1);
  studentAverage.textContent = media;
  
  if (studentData.average >= 7.0) {
    studentStatus.textContent = "Status: APROVADO ✔️";
    studentStatus.style.color = "green";
  } else if (studentData.average >= 5.0) {
    studentStatus.textContent = "Status: RECUPERAÇÃO 💄";
    studentStatus.style.color = "orange";
  } else {
    studentStatus.textContent = "Status: REPROVADO ❌";
    studentStatus.style.color = "red";
  }
} else {
  noGradeCard.style.display = "block";
  gradeCard.style.display = "none";
}

backBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

registerBtn.addEventListener("click", register);
loginBtn.addEventListener("click", login);
clearBtn.addEventListener("click", clearUsers);

adminAreaBtn.addEventListener("click", () => checkAccess("admin"));
teacherAreaBtn.addEventListener("click", () => {
  if (loggedUser && loggedUser.role === "professor") {
    window.location.href = "teacher.html";
  } else {
    checkAccess("professor");
  }
});
studentAreaBtn.addEventListener("click", () => {
  if (loggedUser && loggedUser.role === "aluno") {
    window.location.href = "aluno.html";
  } else {
    checkAccess("aluno");
  }
});
logoutBtn.addEventListener("click", logout);

renderUsers();
updateSessionInfo();

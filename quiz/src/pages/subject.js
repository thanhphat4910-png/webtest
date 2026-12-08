import { loadExam } from "./exam.js";
import { clearProgress } from "../core/storage.js";

export function loadSubject(appDiv, subject) {
  appDiv.innerHTML = "";

  // Nút quay lại
  const backBtn = document.createElement("button");
  backBtn.innerHTML = "&larr; Quay lại trang chủ";
  backBtn.className = "btn btn-outline";
  backBtn.style.marginBottom = "20px";
  backBtn.onclick = () => window.location.reload();
  appDiv.appendChild(backBtn);

  // Tiêu đề môn
  const title = document.createElement("h1");
  title.textContent = `Môn: ${subject.name}`;
  title.className = "page-title";
  title.style.color = "var(--primary)";
  appDiv.appendChild(title);

  if (!subject.exams || subject.exams.length === 0) {
    appDiv.innerHTML +=
      "<p style='color: #64748b;'>Môn này chưa có đề thi.</p>";
    return;
  }

  // Danh sách đề thi
  const examList = document.createElement("div");
  examList.className = "exam-list";

  subject.exams.forEach((exam) => {
    const card = document.createElement("div");
    card.className = "exam-card";

    card.innerHTML = `
      <div class="exam-info">
        <h3>${exam.title}</h3>
        <span>Thời gian: ${exam.duration} phút</span>
      </div>
    `;

    const btnGroup = document.createElement("div");
    btnGroup.className = "exam-buttons"; // Dùng class CSS mới

    const practiceBtn = document.createElement("button");
    practiceBtn.textContent = "Luyện tập";
    practiceBtn.className = "btn btn-outline";
    practiceBtn.onclick = () => {
      clearProgress();
      loadExam(appDiv, exam.path, "practice"); // Truyền cờ 'practice'
    };

    const examBtn = document.createElement("button");
    examBtn.textContent = "Thi thử";
    examBtn.className = "btn btn-primary";
    examBtn.onclick = () => {
      cleanProgress();
      loadExam(appDiv, exam.path, "exam"); // Truyền cờ 'exam'
    };

    btnGroup.appendChild(practiceBtn);
    btnGroup.appendChild(examBtn);
    card.appendChild(btnGroup);
    examList.appendChild(card);
  });

  appDiv.appendChild(examList);
}

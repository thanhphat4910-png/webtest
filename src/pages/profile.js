import { getHistory } from "../core/storage.js";

export function loadProfile(appDiv) {
  appDiv.innerHTML = "";

  // Nút quay lại
  const backBtn = document.createElement("button");
  backBtn.innerHTML = "&larr; Quay lại trang chủ";
  backBtn.className = "btn btn-outline";
  backBtn.style.marginBottom = "20px";
  backBtn.onclick = () => window.location.reload();
  appDiv.appendChild(backBtn);

  // Tiêu đề
  const title = document.createElement("h1");
  title.textContent = "Lịch sử làm bài";
  title.className = "page-title";
  title.style.color = "var(--primary)";
  appDiv.appendChild(title);

  // Lấy dữ liệu
  const history = getHistory();

  if (history.length === 0) {
    appDiv.innerHTML += `
      <div class="empty-history">
        <p>Bạn chưa hoàn thành bài thi nào.</p>
        <p style="font-size: 14px; margin-top: 5px;">Hãy bắt đầu ôn tập ngay nhé!</p>
      </div>
    `;
    return;
  }

  // Danh sách lịch sử
  const list = document.createElement("div");
  list.className = "history-list";

  history.forEach((item) => {
    const card = document.createElement("div");
    card.className = "history-card";

    // Format ngày tháng
    const dateStr = item.date || "Không rõ";

    card.innerHTML = `
      <div class="history-info">
        <h3>${item.examTitle}</h3>
        <p>Thời gian nộp: ${dateStr}</p>
        <p style="margin-top: 4px; color: #16a34a; font-weight: 500;">Đúng: ${item.correctCount} / ${item.totalQuestions} câu</p>
      </div>
      <div class="history-score">
        <div class="score-num">${item.score.toFixed(2)}</div>
        <div class="score-label">/ ${item.maxScore.toFixed(2)} đ</div>
      </div>
    `;

    list.appendChild(card);
  });

  appDiv.appendChild(list);
}

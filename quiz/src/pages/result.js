import { playCompleteSound } from "../utils/sound.js";
import { loadExam } from "./exam.js";
import {
  renderQuestion,
  showQuestionResult,
  disableQuestionInput,
  highlightAnswers,
} from "../components/question-renderer.js";
import { calculateScore } from "../core/scoring.js";

// Thêm tham số userAnswers ở cuối
export function showResult(
  appDiv,
  examData,
  totalScore,
  maxScore,
  correctCount,
  wrongCount,
  incorrectQuestions,
  timeSpent,
  userAnswers,
) {
  appDiv.innerHTML = "";
  playCompleteSound(); // Phát âm thanh khi hiện trang kết quả
  // ... (code cũ giữ nguyên)

  const container = document.createElement("div");
  container.className = "result-container";

  const percent = Math.round((totalScore / maxScore) * 100) || 0;

  const circle = document.createElement("div");
  circle.className = "score-circle";
  circle.style.background = `conic-gradient(var(--primary) ${percent}%, #e2e8f0 ${percent}%)`;

  const innerCircle = document.createElement("div");
  innerCircle.style.cssText =
    "width: 150px; height: 150px; border-radius: 50%; background: white; display: flex; flex-direction: column; align-items: center; justify-content: center;";
  innerCircle.innerHTML = `<span style="font-size: 40px; color: var(--primary);">${totalScore.toFixed(2)}</span><span style="font-size: 14px; color: #64748b;">/ ${maxScore.toFixed(2)} điểm</span>`;
  circle.appendChild(innerCircle);
  container.appendChild(circle);

  container.innerHTML += `
    <h2 style="color: #1e293b; margin-bottom: 10px;">Hoàn thành bài thi!</h2>
    <p style="color: #64748b; margin-bottom: 30px;">Thời gian: ${Math.floor(timeSpent / 60)} phút ${timeSpent % 60} giây</p>
    
    <div class="stat-row">
      <div class="stat-item">
        <span style="color: #16a34a;">Làm đúng</span>
        <span class="stat-value" style="color: #16a34a;">${correctCount}</span>
      </div>
      <div class="stat-item">
        <span style="color: #dc2626;">Làm sai / Bỏ qua</span>
        <span class="stat-value" style="color: #dc2626;">${wrongCount}</span>
      </div>
    </div>
  `;

  const btnGroup = document.createElement("div");
  btnGroup.style.cssText =
    "display: flex; gap: 15px; justify-content: center; margin-top: 20px; flex-wrap: wrap;";

  const homeBtn = document.createElement("button");
  homeBtn.textContent = "Về trang chủ";
  homeBtn.className = "btn btn-outline";
  homeBtn.onclick = () => window.location.reload();
  btnGroup.appendChild(homeBtn);

  // NÚT XEM LẠI BÀI LÀM MỚI
  const reviewBtn = document.createElement("button");
  reviewBtn.textContent = "Xem lại bài làm";
  reviewBtn.className = "btn btn-primary";
  reviewBtn.onclick = () => showReview(appDiv, examData, userAnswers);
  btnGroup.appendChild(reviewBtn);

  if (incorrectQuestions && incorrectQuestions.length > 0) {
    const retryBtn = document.createElement("button");
    retryBtn.textContent = `Làm lại ${incorrectQuestions.length} câu sai`;
    retryBtn.className = "btn btn-outline";
    retryBtn.style.borderColor = "#f59e0b";
    retryBtn.style.color = "#d97706";
    retryBtn.onclick = () => {
      const retryExamData = {
        id: `retry-${Date.now()}`,
        title: "Luyện tập các câu làm sai",
        duration: incorrectQuestions.length * 1,
        questions: incorrectQuestions,
      };
      loadExam(appDiv, retryExamData, "practice");
    };
    btnGroup.appendChild(retryBtn);
  }

  container.appendChild(btnGroup);
  appDiv.appendChild(container);
  if (window.MathJax) {
    MathJax.typesetPromise([appDiv]).catch((err) =>
      console.log("Lỗi Toán:", err),
    );
  }
}

// HÀM HIỂN THỊ TRANG XEM LẠI BÀI LÀM (CÓ BỘ LỌC TABS)
function showReview(appDiv, examData, userAnswers) {
  appDiv.innerHTML = "";

  // Nút quay lại kết quả
  const backBtn = document.createElement("button");
  backBtn.innerHTML = "&larr; Quay lại kết quả";
  backBtn.className = "btn btn-outline";
  backBtn.style.marginBottom = "20px";
  backBtn.onclick = () => {
    let totalScore = 0,
      maxScore = 0,
      correctCount = 0;
    const incorrectQuestions = [];
    examData.questions.forEach((q) => {
      maxScore += q.score || 0.25;
      const { score, status } = calculateScore(q, userAnswers[q.id]);
      totalScore += score;
      if (status === "correct") correctCount++;
      else incorrectQuestions.push(q);
    });
    showResult(
      appDiv,
      examData,
      totalScore,
      maxScore,
      correctCount,
      incorrectQuestions.length,
      incorrectQuestions,
      0,
      userAnswers,
    );
  };
  appDiv.appendChild(backBtn);

  const title = document.createElement("h1");
  title.textContent = "Xem lại bài làm";
  title.className = "page-title";
  title.style.marginBottom = "20px";
  appDiv.appendChild(title);

  // Tính toán số lượng câu Đúng/Sai để hiện lên Tabs
  let countCorrect = 0;
  let countWrong = 0;

  // Tạo thanh Tabs
  const tabsContainer = document.createElement("div");
  tabsContainer.className = "review-tabs";
  tabsContainer.innerHTML = `
    <button class="review-tab active" id="tab-all">Tất cả <span class="tab-count">${examData.questions.length}</span></button>
    <button class="review-tab" id="tab-correct">Đúng <span class="tab-count" id="count-correct">0</span></button>
    <button class="review-tab" id="tab-wrong">Sai <span class="tab-count" id="count-wrong">0</span></button>
  `;
  appDiv.appendChild(tabsContainer);

  const container = document.createElement("div");
  container.className = "exam-layout";

  // Render tất cả câu hỏi, đồng thời đếm số câu đúng/sai
  examData.questions.forEach((q, index) => {
    const qEl = renderQuestion(q, index, userAnswers[q.id] || null);
    const { score, status } = calculateScore(q, userAnswers[q.id] || null);

    // Gắn data-status để tí nữa dùng CSS ẩn/hiện
    if (status === "correct") {
      qEl.dataset.status = "correct";
      countCorrect++;
    } else {
      qEl.dataset.status = "wrong";
      countWrong++;
    }

    container.appendChild(qEl);
    disableQuestionInput(`container-${q.id}`);
    highlightAnswers(q, userAnswers[q.id] || null);
    showQuestionResult(q, status, score);
  });

  appDiv.appendChild(container);

  // Cập nhật số lượng vào Tabs
  document.getElementById("count-correct").textContent = countCorrect;
  document.getElementById("count-wrong").textContent = countWrong;

  // Logic lọc Tabs
  const tabAll = document.getElementById("tab-all");
  const tabCorrect = document.getElementById("tab-correct");
  const tabWrong = document.getElementById("tab-wrong");
  const questionCards = container.querySelectorAll(".question-card");

  function setActiveTab(activeTab) {
    [tabAll, tabCorrect, tabWrong].forEach((t) => t.classList.remove("active"));
    activeTab.classList.add("active");
  }

  tabAll.onclick = () => {
    setActiveTab(tabAll);
    questionCards.forEach((card) => (card.style.display = "block"));
  };

  tabCorrect.onclick = () => {
    setActiveTab(tabCorrect);
    questionCards.forEach((card) => {
      card.style.display = card.dataset.status === "correct" ? "block" : "none";
    });
  };

  tabWrong.onclick = () => {
    setActiveTab(tabWrong);
    questionCards.forEach((card) => {
      card.style.display = card.dataset.status === "wrong" ? "block" : "none";
    });
  };
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Render công thức cho toàn bộ trang xem lại
  if (window.MathJax) {
    window.MathJax.typesetPromise([appDiv]).catch((err) =>
      console.log("Lỗi Toán:", err),
    );
  }
}

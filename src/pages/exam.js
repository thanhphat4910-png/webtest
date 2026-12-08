import {
  renderQuestion,
  renderGroup,
  showQuestionResult,
  disableQuestionInput,
  highlightAnswers,
} from "../components/question-renderer.js";
import { calculateScore } from "../core/scoring.js";
import {
  saveProgress,
  getProgress,
  clearProgress,
  saveHistory,
} from "../core/storage.js";
import { showResult } from "./result.js";
import {
  playCorrectSound,
  playWrongSound,
  playCompleteSound,
} from "../utils/sound.js";

// Hàm chia nhóm câu hỏi theo Section để hiện lên Sidebar
function getGroupedQuestions(questions) {
  const groups = {};
  questions.forEach((q) => {
    let key = q.section || "Phần khác";
    if (!groups[key]) groups[key] = [];
    groups[key].push(q);
  });
  return groups;
}

// Thuật toán xáo trộn thông minh
function applyShuffle(examData) {
  if (localStorage.getItem("app_shuffle") === "off") return examData;

  const groups = getGroupedQuestions(examData.questions);
  const newQuestions = [];

  // Lấy danh sách các section theo đúng thứ tự xuất hiện ban đầu
  const uniqueSections = [
    ...new Set(examData.questions.map((q) => q.section || "Phần khác")),
  ];

  uniqueSections.forEach((sec) => {
    let qs = [...groups[sec]];
    const hasSpecialGroup = qs.some((q) => q.group);

    if (!hasSpecialGroup) {
      // Xáo trộn câu hỏi nếu là phần bình thường
      qs = qs.sort(() => Math.random() - 0.5);
    } else {
      // Nếu là Reading/Listening, gom nhóm lại, xáo trộn thứ tự các bài với nhau
      const subGroups = {};
      qs.forEach((q) => {
        let gKey = q.group || q.id;
        if (!subGroups[gKey]) subGroups[gKey] = [];
        subGroups[gKey].push(q);
      });
      qs = Object.values(subGroups)
        .sort(() => Math.random() - 0.5)
        .flat();
    }

    // Xáo trộn đáp án A, B, C, D trong từng câu
    qs.forEach((q) => {
      if (q.type === "multiple-choice" && q.options && q.options.length > 0) {
        q.options = q.options.sort(() => Math.random() - 0.5);
      }
    });
    newQuestions.push(...qs);
  });

  return { ...examData, questions: newQuestions };
}

export async function loadExam(appDiv, examSource, mode = "exam") {
  appDiv.innerHTML =
    "<p style='text-align:center; margin-top:50px;'>Đang tải đề thi...</p>";

  try {
    let examData;
    if (typeof examSource === "string") {
      const response = await fetch(examSource);
      const rawData = await response.json();
      examData = applyShuffle(rawData); // Áp dụng xáo trộn
    } else {
      examData = examSource;
    }

    appDiv.innerHTML = "";

    let viewIndex = 0; // Quản lý trang hiện tại
    let answers = getProgress(examData.id) || {};
    let flaggedQuestions =
      JSON.parse(localStorage.getItem(`flags_${examData.id}`)) || [];
    let practiceChecked = {};

    // TẠO MẢNG PAGES (Gom nhóm các câu cùng group thành 1 trang)
    let pages = [];
    let i = 0;
    while (i < examData.questions.length) {
      const q = examData.questions[i];
      if (q.group) {
        const groupQs = [];
        while (
          i < examData.questions.length &&
          examData.questions[i].group === q.group
        ) {
          groupQs.push(examData.questions[i]);
          i++;
        }
        pages.push({ questions: groupQs, startIndex: i - groupQs.length });
      } else {
        pages.push({ questions: [q], startIndex: i });
        i++;
      }
    }

    // --- TẠO CÁC THÀNH PHẦN GIAO DIỆN (Máy tính, Drawer, Header...) ---
    // (Giữ nguyên phần tạo calcWrapper, backdrop, drawer, header như file cũ của bạn)
    const calcWrapper = document.createElement("div");
    calcWrapper.className = "calc-wrapper";
    calcWrapper.innerHTML = `
      <div class="calc-box" id="calc-box">
        <input type="text" class="calc-screen" id="calc-screen" readonly value="0">
        <div class="calc-grid">
          <button onclick="calcInput('C')" style="color:red;">C</button><button onclick="calcInput('(')">(</button><button onclick="calcInput(')')">)</button><button onclick="calcInput('/')" class="op">÷</button>
          <button onclick="calcInput('7')">7</button><button onclick="calcInput('8')">8</button><button onclick="calcInput('9')">9</button><button onclick="calcInput('*')" class="op">×</button>
          <button onclick="calcInput('4')">4</button><button onclick="calcInput('5')">5</button><button onclick="calcInput('6')">6</button><button onclick="calcInput('-')" class="op">-</button>
          <button onclick="calcInput('1')">1</button><button onclick="calcInput('2')">2</button><button onclick="calcInput('3')">3</button><button onclick="calcInput('+')" class="op">+</button>
          <button onclick="calcInput('0')" style="grid-column: span 2;">0</button><button onclick="calcInput('.')">.</button><button onclick="calcCalculate()" class="eq">=</button>
        </div>
      </div>
      <button class="calc-toggle" id="btn-calc-toggle"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="8" y2="18.01"/><line x1="12" y1="18" x2="12" y2="18.01"/><line x1="16" y1="18" x2="16" y2="18.01"/></svg></button>
    `;
    document.body.appendChild(calcWrapper);
    const calcScreen = document.getElementById("calc-screen");
    document.getElementById("btn-calc-toggle").onclick = () =>
      document.getElementById("calc-box").classList.toggle("show");
    window.calcInput = (val) => {
      if (val === "C") calcScreen.value = "0";
      else if (calcScreen.value === "0" && val !== ".") calcScreen.value = val;
      else calcScreen.value += val;
    };
    window.calcCalculate = () => {
      try {
        calcScreen.value = eval(
          calcScreen.value.replace(/×/g, "*").replace(/÷/g, "/"),
        );
      } catch {
        calcScreen.value = "Lỗi";
      }
    };

    const backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    document.body.appendChild(backdrop);

    const drawer = document.createElement("div");
    drawer.className = "exam-drawer";
    drawer.innerHTML = `
      <div class="drawer-header"><h3>Danh sách câu hỏi</h3><button class="btn-close-drawer">&times;</button></div>
      <div class="sidebar-grid"></div>
      ${mode === "exam" ? `<button id="btn-submit-drawer" class="btn btn-primary btn-submit-bottom">Nộp bài</button>` : ""}
    `;
    document.body.appendChild(drawer);
    const sidebarGrid = drawer.querySelector(".sidebar-grid");

    const openDrawer = () => {
      drawer.classList.add("open");
      backdrop.classList.add("show");
    };
    const closeDrawer = () => {
      drawer.classList.remove("open");
      backdrop.classList.remove("show");
    };
    drawer.querySelector(".btn-close-drawer").onclick = closeDrawer;
    backdrop.onclick = closeDrawer;

    const header = document.createElement("div");
    header.className = "exam-header";
    header.innerHTML = `
      <div class="header-left">
        <button id="btn-back-home" class="btn-home-icon" title="Về trang chủ">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </button>
        <h2 class="header-title">${examData.title} ${mode === "practice" ? '<span style="color:var(--primary); font-size:0.85rem;">(Luyện tập)</span>' : ""}</h2>
      </div>
      <div class="header-right">
        ${mode === "exam" ? `<div class="timer" id="timer-display">${examData.duration || 45}:00</div>` : ""}
        <button id="btn-open-drawer" class="btn-toggle-sidebar">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg> 
          <span class="hide-on-mobile">DS Câu hỏi</span>
        </button>
      </div>
    `;
    appDiv.appendChild(header);

    document.getElementById("btn-open-drawer").onclick = openDrawer;
    document.getElementById("btn-back-home").onclick = () => {
      if (confirm("Bạn có chắc muốn thoát? Tiến độ đã được tự động lưu."))
        window.location.reload();
    };

    const layout = document.createElement("div");
    layout.className = "exam-layout";

    const flagWrapper = document.createElement("div");
    flagWrapper.style.cssText =
      "display:flex; justify-content:flex-end; margin-bottom: 15px;";
    const flagBtn = document.createElement("button");
    flagBtn.className = "btn-flag";
    flagBtn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg> Cắm cờ`;
    flagBtn.onclick = () => {
      const qId = pages[viewIndex].questions[0].id;
      if (flaggedQuestions.includes(qId)) {
        flaggedQuestions = flaggedQuestions.filter((id) => id !== qId);
        flagBtn.classList.remove("flagged");
      } else {
        flaggedQuestions.push(qId);
        flagBtn.classList.add("flagged");
      }
      localStorage.setItem(
        `flags_${examData.id}`,
        JSON.stringify(flaggedQuestions),
      );
      updateSidebar();
    };

    const questionContainer = document.createElement("div");
    const navButtons = document.createElement("div");
    navButtons.className = "nav-buttons";
    navButtons.innerHTML = `
      <button id="btn-prev" class="btn btn-outline">&larr; Câu trước</button>
      <button id="btn-next" class="btn btn-primary">${mode === "practice" ? "Kiểm tra" : "Câu tiếp &rarr;"}</button>
    `;

    layout.appendChild(flagWrapper);
    layout.appendChild(questionContainer);
    layout.appendChild(navButtons);

    const submitBtnMain = document.createElement("button");
    submitBtnMain.textContent = "Nộp bài";
    submitBtnMain.className = "btn btn-primary";
    submitBtnMain.style.cssText =
      "width: 100%; margin: 10px 0 50px 0; padding: 15px; font-size: 18px; border-radius: 8px;";
    if (mode === "exam") layout.appendChild(submitBtnMain);
    appDiv.appendChild(layout);

    // --- LOGIC XỬ LÝ ---
    function getCurrentAnswer(q) {
      if (q.type === "multiple-choice") {
        const checked = document.querySelector(`input[name="${q.id}"]:checked`);
        return checked ? checked.value : null;
      } else if (q.type === "short-answer") {
        const input = document.querySelector(`input[name="${q.id}"]`);
        return input ? input.value : null;
      } else if (q.type === "true-false") {
        const ans = {};
        q.statements.forEach((st) => {
          const checked = document.querySelector(
            `input[name="${q.id}-${st.id}"]:checked`,
          );
          if (checked) ans[st.id] = checked.value;
        });
        return ans;
      } else if (q.type === "fill-blank") {
        const ans = {};
        document
          .querySelectorAll(`#container-${q.id} .blank-slot`)
          .forEach((slot) => {
            ans[slot.dataset.id] = slot.dataset.answer || "";
          });
        return ans;
      }
      return null;
    }

    // Cập nhật Sidebar có chia phần
    function updateSidebar() {
      sidebarGrid.innerHTML = "";
      const groups = getGroupedQuestions(examData.questions);
      let globalIndex = 0;

      for (const [sectionName, qs] of Object.entries(groups)) {
        const sectionTitle = document.createElement("div");
        sectionTitle.style.cssText =
          "grid-column: span 5; margin-top: 15px; margin-bottom: 5px; font-weight: bold; font-size: 0.9rem; color: var(--primary); border-bottom: 1px solid var(--border); padding-bottom: 5px;";
        sectionTitle.textContent = `${sectionName} (Câu ${globalIndex + 1} - ${globalIndex + qs.length})`;
        sidebarGrid.appendChild(sectionTitle);

        qs.forEach((q) => {
          const pageIdx = pages.findIndex((p) => p.questions.includes(q));
          const btn = document.createElement("button");
          btn.className = "sidebar-btn";
          btn.textContent = globalIndex + 1;

          if (pageIdx === viewIndex) btn.classList.add("current");
          if (flaggedQuestions.includes(q.id)) btn.classList.add("flagged");

          if (answers[q.id]) btn.classList.add("answered");

          btn.onclick = () => {
            viewIndex = pageIdx;
            renderCurrent();
            closeDrawer();
          };
          sidebarGrid.appendChild(btn);
          globalIndex++;
        });
      }
    }

    function renderCurrent() {
      questionContainer.innerHTML = "";
      questionContainer.style.opacity = "0";
      questionContainer.style.transition = "opacity 0.2s ease-in-out";

      const currentPage = pages[viewIndex];

      // NẾU LÀ NHÓM (READING/LISTENING)
      if (currentPage.questions.length > 1) {
        const groupEl = renderGroup(
          currentPage.questions,
          currentPage.startIndex,
          answers,
        );
        questionContainer.appendChild(groupEl);

        if (practiceChecked[currentPage.questions[0].id]) {
          currentPage.questions.forEach((q) => {
            const qEl = document.getElementById(`container-${q.id}`);
            if (qEl) {
              disableQuestionInput(`container-${q.id}`);
              const { score, status } = calculateScore(q, answers[q.id]);
              showQuestionResult(q, status, score);
              highlightAnswers(q, answers[q.id]);
            }
          });
        }
      } else {
        // NẾU LÀ 1 CÂU BÌNH THƯỜNG
        const q = currentPage.questions[0];
        const isChecked = practiceChecked[q.id];
        const qEl = renderQuestion(
          q,
          currentPage.startIndex,
          answers[q.id] || null,
        );
        questionContainer.appendChild(qEl);

        if (isChecked) {
          disableQuestionInput(`container-${q.id}`);
          const { score, status } = calculateScore(q, answers[q.id]);
          showQuestionResult(q, status, score);
          highlightAnswers(q, answers[q.id]);
        }
      }

      // Cập nhật nút bấm điều hướng
      document.getElementById("btn-prev").disabled = viewIndex === 0;
      const nextBtn = document.getElementById("btn-next");

      if (viewIndex === pages.length - 1) {
        if (mode === "practice") {
          nextBtn.textContent = "Hoàn thành";
          nextBtn.onclick = () => submitExam();
        } else {
          nextBtn.disabled = true;
          nextBtn.textContent = "Hết đề";
        }
      } else {
        nextBtn.textContent =
          mode === "practice" ? "Kiểm tra" : "Câu tiếp \u2192";

        if (mode === "practice") {
          const firstQ = currentPage.questions[0];
          if (practiceChecked[firstQ.id]) {
            nextBtn.textContent = "Tiếp tục \u2192";
            nextBtn.onclick = () => {
              viewIndex++;
              renderCurrent();
            };
          } else {
            nextBtn.onclick = () => {
              currentPage.questions.forEach((q) => {
                const ans = getCurrentAnswer(q);
                answers[q.id] = ans;
                practiceChecked[q.id] = true;
                const { status } = calculateScore(q, ans);
                if (status === "correct") playCorrectSound();
                else playWrongSound();
              });
              updateSidebar();
              renderCurrent();
            };
          }
        } else {
          nextBtn.onclick = () => {
            viewIndex++;
            renderCurrent();
          };
        }
      }

      // Cập nhật Cắm cờ
      const firstQId = currentPage.questions[0].id;
      if (flaggedQuestions.includes(firstQId)) flagBtn.classList.add("flagged");
      else flagBtn.classList.remove("flagged");

      updateSidebar();

      if (window.MathJax) {
        window.MathJax.typesetPromise([questionContainer])
          .then(() => {
            questionContainer.style.opacity = "1";
          })
          .catch(() => {
            questionContainer.style.opacity = "1";
          });
      } else {
        questionContainer.style.opacity = "1";
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document.getElementById("btn-prev").onclick = () => {
      if (viewIndex > 0) {
        viewIndex--;
        renderCurrent();
      }
    };
    renderCurrent();

    // --- TIMER ---
    let timeLeft = (examData.duration || 45) * 60;
    let timerInterval;
    if (mode === "exam") {
      const timerDisplay = document.getElementById("timer-display");
      timerInterval = setInterval(() => {
        timeLeft--;
        const m = Math.floor(timeLeft / 60)
          .toString()
          .padStart(2, "0");
        const s = (timeLeft % 60).toString().padStart(2, "0");
        timerDisplay.textContent = `${m}:${s}`;
        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          alert("Hết giờ làm bài!");
          submitExam();
        }
      }, 1000);
    }

    // --- NỘP BÀI ---
    function submitExam() {
      if (
        mode === "exam" &&
        timeLeft > 0 &&
        !confirm("Bạn có chắc chắn muốn nộp bài?")
      )
        return;

      // Lưu đáp án của trang hiện tại trước khi nộp
      pages[viewIndex].questions.forEach((q) => {
        const ans = getCurrentAnswer(q);
        if (ans) answers[q.id] = ans;
      });

      if (timerInterval) clearInterval(timerInterval);

      let totalScore = 0,
        maxScore = 0,
        correctCount = 0;
      const incorrectQuestions = [];

      examData.questions.forEach((q) => {
        maxScore += q.score || 0.25;
        const userAnswer = answers[q.id] || null;
        const { score, status } = calculateScore(q, userAnswer);
        totalScore += score;
        q._userScore = score;
        if (status === "correct") correctCount++;
        else incorrectQuestions.push(q);
      });

      saveHistory(
        examData.id,
        examData.title,
        totalScore,
        maxScore,
        correctCount,
        examData.questions.length,
      );
      clearProgress();

      document.body.removeChild(drawer);
      document.body.removeChild(backdrop);
      document.body.removeChild(calcWrapper);

      playCompleteSound();
      const timeSpent = examData.duration * 60 - timeLeft;

      showResult(
        appDiv,
        examData,
        totalScore,
        maxScore,
        correctCount,
        incorrectQuestions.length,
        incorrectQuestions,
        timeSpent,
        answers,
      );
    }

    if (mode === "exam") {
      submitBtnMain.onclick = submitExam;
      if (document.getElementById("btn-submit-drawer")) {
        document.getElementById("btn-submit-drawer").onclick = submitExam;
      }
    }
  } catch (error) {
    appDiv.innerHTML = `<p style="color:red; text-align:center;">Lỗi tải đề: ${error.message}</p>`;
  }
}

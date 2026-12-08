// Hàm chuyển đổi **text** thành in đậm
function formatText(str) {
  if (!str) return "";
  return str.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
}

export function renderQuestion(question, index, initialAnswer = null) {
  const container = document.createElement("div");
  container.className = "question-card";
  container.id = `container-${question.id}`;

  const title = document.createElement("h3");
  title.className = "question-title";
  // Dùng innerHTML kết hợp formatText để in đậm
  title.innerHTML = `Câu ${index + 1}: ${formatText(question.content)}`;
  container.appendChild(title);

  // HIỂN THỊ HÌNH ẢNH
  if (question.image) {
    const imgWrapper = document.createElement("div");
    imgWrapper.style.cssText = "text-align: center; margin: 15px 0;";
    const img = document.createElement("img");
    img.src = question.image;
    img.style.cssText =
      "max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);";
    imgWrapper.appendChild(img);
    container.appendChild(imgWrapper);
  }

  // ÂM THANH
  if (question.audio) {
    const audioWrapper = document.createElement("div");
    audioWrapper.style.cssText =
      "margin: 15px 0; padding: 15px; background: var(--bg); border-radius: 8px; border: 1px solid var(--border);";
    const audioTitle = document.createElement("p");
    audioTitle.innerHTML = `<strong>🎧 Audio Listening:</strong>`;
    audioTitle.style.marginBottom = "10px";
    const audioEl = document.createElement("audio");
    audioEl.controls = true;
    audioEl.src = question.audio;
    audioEl.style.width = "100%";
    audioWrapper.appendChild(audioTitle);
    audioWrapper.appendChild(audioEl);
    container.appendChild(audioWrapper);
  }

  // BIỂU ĐỒ
  if (question.chart || question.charts) {
    const chartsData = question.charts || [question.chart];
    const chartWrapper = document.createElement("div");
    chartWrapper.style.cssText =
      "display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; margin: 20px 0;";

    chartsData.forEach((chartConfig, i) => {
      const box = document.createElement("div");
      box.style.cssText = "width: 300px; text-align: center;";
      box.innerHTML = `<h4>${chartConfig.title || ""}</h4>`;

      const canvas = document.createElement("canvas");
      canvas.id = `chart-${question.id}-${i}`;
      box.appendChild(canvas);
      chartWrapper.appendChild(box);

      setTimeout(() => {
        const canvasEl = document.getElementById(`chart-${question.id}-${i}`);
        if (canvasEl) {
          Chart.register(ChartDataLabels);
          new Chart(canvasEl, {
            type: chartConfig.type,
            data: {
              labels: chartConfig.labels,
              datasets: chartConfig.datasets,
            },
            options: {
              responsive: true,
              plugins: {
                legend: { position: "bottom" },
                datalabels: {
                  color: chartConfig.type === "bar" ? "#1e293b" : "#ffffff",
                  anchor: chartConfig.type === "bar" ? "end" : "center",
                  align: chartConfig.type === "bar" ? "top" : "center",
                  font: { weight: "bold", size: 12 },
                  formatter: (value) => {
                    if (
                      chartConfig.type === "doughnut" ||
                      chartConfig.type === "pie"
                    )
                      return value + "%";
                    return value;
                  },
                },
              },
            },
          });
        }
      }, 100);
    });
    container.appendChild(chartWrapper);
  }

  const body = document.createElement("div");

  // CÁC DẠNG CÂU HỎI
  if (question.type === "multiple-choice") {
    question.options.forEach((opt) => {
      const label = document.createElement("label");
      label.className = "option-label";
      const checked = initialAnswer === opt.id ? "checked" : "";
      label.innerHTML = `
        <input type="radio" name="${question.id}" value="${opt.id}" ${checked}> 
        <span><strong>${opt.id.toUpperCase()}.</strong> ${formatText(opt.text)}</span>
      `;
      body.appendChild(label);
    });
  } else if (question.type === "true-false") {
    question.statements.forEach((st) => {
      const row = document.createElement("div");
      row.style.cssText =
        "margin-bottom: 16px; display: flex; flex-direction: column; gap: 8px; padding-bottom: 12px; border-bottom: 1px dashed #e2e8f0;";

      const textSpan = document.createElement("span");
      textSpan.innerHTML = `${st.id.toUpperCase()}) ${formatText(st.text)}`;
      textSpan.style.fontWeight = "500";
      row.appendChild(textSpan);

      const btnGroup = document.createElement("div");
      btnGroup.style.cssText = "display: flex; gap: 12px;";

      ["true", "false"].forEach((val) => {
        const label = document.createElement("label");
        label.className = "tf-btn";
        const isChecked =
          initialAnswer && initialAnswer[st.id] === val ? "checked" : "";
        const activeClass =
          initialAnswer && initialAnswer[st.id] === val ? "active" : null;

        if (activeClass) label.classList.add(activeClass);

        label.innerHTML = `
          <input type="radio" name="${question.id}-${st.id}" value="${val}" style="display:none;" ${isChecked}>
          <span>${val === "true" ? "Đúng" : "Sai"}</span>
        `;

        label.querySelector("input").onchange = (e) => {
          btnGroup
            .querySelectorAll(".tf-btn")
            .forEach((btn) => btn.classList.remove("active"));
          if (e.target.checked) label.classList.add("active");
        };

        btnGroup.appendChild(label);
      });
      row.appendChild(btnGroup);
      body.appendChild(row);
    });
  } else if (question.type === "short-answer") {
    const val = initialAnswer ? initialAnswer : "";
    body.innerHTML = `<input type="text" name="${question.id}" class="text-input" placeholder="Nhập đáp án..." value="${val}">`;
  } else if (question.type === "fill-blank") {
    let htmlContent = question.content;
    question.blanks.forEach((blank) => {
      const ansId =
        initialAnswer && initialAnswer[blank.id] ? initialAnswer[blank.id] : "";
      const ansText = ansId
        ? question.options.find((o) => o.id === ansId)?.text
        : "";
      const filledClass = ansId ? "filled" : "";
      htmlContent = htmlContent.replace(
        `{{${blank.id}}}`,
        `<span class="blank-slot ${filledClass}" data-id="${blank.id}" data-answer="${ansId}">${ansText}</span>`,
      );
    });

    title.innerHTML = `Câu ${index + 1}:`;
    body.innerHTML = `<div class="fill-blank-text" style="font-size: 18px; line-height: 2;">${formatText(htmlContent)}</div>`;

    const wordBank = document.createElement("div");
    wordBank.className = "word-bank";
    wordBank.style.cssText =
      "display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; padding-top: 20px; border-top: 2px dashed #e2e8f0;";

    const fillSlot = (slot, chip) => {
      if (slot.classList.contains("filled")) {
        const oldWordId = slot.dataset.answer;
        const oldChip = wordBank.querySelector(
          `.word-chip[data-id="${oldWordId}"]`,
        );
        if (oldChip) {
          oldChip.style.opacity = "1";
          oldChip.style.pointerEvents = "auto";
          oldChip.classList.remove("used");
        }
      }
      slot.textContent = chip.textContent;
      slot.dataset.answer = chip.dataset.id;
      slot.classList.add("filled");
      chip.style.opacity = "0.3";
      chip.style.pointerEvents = "none";
      chip.classList.add("used");
    };

    const clearSlot = (slot) => {
      const wordId = slot.dataset.answer;
      const chip = wordBank.querySelector(`.word-chip[data-id="${wordId}"]`);
      if (chip) {
        chip.style.opacity = "1";
        chip.style.pointerEvents = "auto";
        chip.classList.remove("used");
      }
      slot.textContent = "";
      slot.dataset.answer = "";
      slot.classList.remove("filled");
    };

    [...question.options]
      .sort(() => Math.random() - 0.5)
      .forEach((opt) => {
        const chip = document.createElement("div");
        chip.className = "word-chip";
        chip.innerHTML = formatText(opt.text);
        chip.dataset.id = opt.id;

        if (initialAnswer && Object.values(initialAnswer).includes(opt.id)) {
          chip.style.opacity = "0.3";
          chip.style.pointerEvents = "none";
          chip.classList.add("used");
        }

        chip.draggable = true;
        chip.ondragstart = (e) => {
          e.dataTransfer.setData("text", opt.id);
          setTimeout(() => {
            if (!chip.classList.contains("used")) chip.style.opacity = "0.5";
          }, 0);
        };
        chip.ondragend = () => {
          if (!chip.classList.contains("used")) chip.style.opacity = "1";
        };
        chip.onclick = () => {
          if (chip.classList.contains("used")) return;
          const emptySlot = body.querySelector(".blank-slot:not(.filled)");
          if (emptySlot) fillSlot(emptySlot, chip);
        };
        wordBank.appendChild(chip);
      });

    body.appendChild(wordBank);
    body.querySelectorAll(".blank-slot").forEach((slot) => {
      slot.onclick = () => {
        if (slot.classList.contains("filled")) clearSlot(slot);
      };
      slot.ondragover = (e) => {
        e.preventDefault();
        slot.classList.add("dragover");
      };
      slot.ondragleave = () => slot.classList.remove("dragover");
      slot.ondrop = (e) => {
        e.preventDefault();
        slot.classList.remove("dragover");
        const wordId = e.dataTransfer.getData("text");
        const chip = wordBank.querySelector(`.word-chip[data-id="${wordId}"]`);
        if (chip && !chip.classList.contains("used")) fillSlot(slot, chip);
      };
    });
  }

  container.appendChild(body);

  const resultBox = document.createElement("div");
  resultBox.id = `result-${question.id}`;
  container.appendChild(resultBox);

  return container;
}

export function showQuestionResult(question, status, score) {
  const resultBox = document.getElementById(`result-${question.id}`);
  if (!resultBox) return;

  let className = "result-wrong";
  let text = "Sai";
  if (status === "correct") {
    className = "result-correct";
    text = "Chính xác";
  } else if (status === "partial") {
    className = "result-partial";
    text = "Đúng một phần";
  }

  resultBox.innerHTML = `
    <div class="result-box ${className}">
      <strong>${text} (${score} điểm)</strong>
      ${question.explanation ? `<p style="margin-top: 8px; font-size: 14px;"><strong>Giải thích:</strong> ${formatText(question.explanation)}</p>` : ""}
    </div>
  `;
}

export function disableQuestionInput(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const inputs = container.querySelectorAll(
    "input, select, .tf-btn, .word-chip, .blank-slot",
  );
  inputs.forEach((input) => {
    if (input.tagName === "INPUT") input.disabled = true;
    input.style.pointerEvents = "none";
    input.style.opacity = "0.7";
  });
}

export function highlightAnswers(question, userAnswer) {
  const container = document.getElementById(`container-${question.id}`);
  if (!container) return;

  if (question.type === "multiple-choice") {
    const labels = container.querySelectorAll(".option-label");
    labels.forEach((label, index) => {
      const opt = question.options[index];
      label.classList.remove("correct", "wrong");
      if (opt.id === question.correctOptionId) label.classList.add("correct");
      else if (userAnswer === opt.id && opt.id !== question.correctOptionId)
        label.classList.add("wrong");
    });
  } else if (question.type === "true-false") {
    question.statements.forEach((st) => {
      const trueBtn = container.querySelector(
        `input[name="${question.id}-${st.id}"][value="true"]`,
      ).parentElement;
      const falseBtn = container.querySelector(
        `input[name="${question.id}-${st.id}"][value="false"]`,
      ).parentElement;
      const userVal = userAnswer ? userAnswer[st.id] : null;
      const correctVal = String(st.correct);

      trueBtn.classList.remove("correct", "wrong");
      falseBtn.classList.remove("correct", "wrong");

      if (userVal === correctVal) {
        if (correctVal === "true") trueBtn.classList.add("correct");
        else falseBtn.classList.add("correct");
      } else {
        if (userVal) {
          if (userVal === "true") trueBtn.classList.add("wrong");
          else falseBtn.classList.add("wrong");
        }
        if (correctVal === "true") trueBtn.classList.add("correct");
        else falseBtn.classList.add("correct");
      }
    });
  } else if (question.type === "fill-blank") {
    const slots = container.querySelectorAll(".blank-slot");
    slots.forEach((slot) => {
      const blankId = slot.dataset.id;
      const blankConfig = question.blanks.find((b) => b.id === blankId);
      const correctId = blankConfig.correctAnswerId;
      const userAnsId = userAnswer ? userAnswer[blankId] : null;

      slot.classList.remove("correct", "wrong");
      if (userAnsId === correctId) slot.classList.add("correct");
      else if (userAnsId) slot.classList.add("wrong");
    });
  }
}
// Hàm render gộp nhóm (Dành riêng cho bài Đọc/Listening)
export function renderGroup(questions, startIndex, userAnswers) {
  const groupContainer = document.createElement("div");
  const firstQ = questions[0];

  // 1. Hiển thị Đoạn văn (nếu có)
  if (firstQ.passage) {
    const passageBox = document.createElement("div");
    passageBox.style.cssText =
      "background: var(--bg); padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid var(--border); line-height: 1.8; font-size: 1.05rem;";
    passageBox.innerHTML = `<strong>📖 Đọc hiểu:</strong><br><br>${firstQ.passage}`;
    groupContainer.appendChild(passageBox);
  }

  // 2. Hiển thị Audio (nếu có)
  if (firstQ.audio) {
    const audioWrapper = document.createElement("div");
    audioWrapper.style.cssText =
      "margin-bottom: 20px; padding: 15px; background: var(--bg); border-radius: 8px; border: 1px solid var(--border);";
    audioWrapper.innerHTML = `
      <p style="margin-bottom:10px;"><strong>🎧 Audio:</strong></p>
      <audio controls src="${firstQ.audio}" style="width: 100%;"></audio>
    `;
    groupContainer.appendChild(audioWrapper);
  }

  // 3. Render từng câu hỏi trong nhóm
  questions.forEach((q, i) => {
    // Ẩn passage/audio ở từng câu vì đã hiện ở trên cùng
    const qClone = { ...q, audio: null, passage: null };
    const userAns = userAnswers ? userAnswers[q.id] : null;
    const qEl = renderQuestion(qClone, startIndex + i, userAns);
    groupContainer.appendChild(qEl);
  });

  return groupContainer;
}

const STORAGE_KEY = "quiz_progress_v1";
const HISTORY_KEY = "quiz_history_v1";

export function saveProgress(examId, answers) {
  const data = { examId, answers, timestamp: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getProgress(examId) {
  const dataStr = localStorage.getItem(STORAGE_KEY);
  if (!dataStr) return null;
  const data = JSON.parse(dataStr);
  return data.examId === examId ? data.answers : null;
}

export function clearProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

// Hàm lưu lịch sử
export function saveHistory(
  examId,
  examTitle,
  score,
  maxScore,
  correctCount,
  totalQuestions,
) {
  const historyStr = localStorage.getItem(HISTORY_KEY);
  let history = historyStr ? JSON.parse(historyStr) : [];

  history.unshift({
    examId,
    examTitle,
    score,
    maxScore,
    correctCount,
    totalQuestions,
    date: new Date().toLocaleString("vi-VN"),
  });

  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

// Hàm lấy lịch sử
export function getHistory() {
  const historyStr = localStorage.getItem(HISTORY_KEY);
  return historyStr ? JSON.parse(historyStr) : [];
}

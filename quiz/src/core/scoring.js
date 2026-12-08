export function calculateScore(question, userAnswer) {
  let score = 0;
  let status = "wrong"; // 'correct', 'partial', 'wrong'

  if (question.type === "multiple-choice") {
    if (userAnswer === question.correctOptionId) {
      score = question.score || 0.25;
      status = "correct";
    }
  } else if (question.type === "true-false") {
    let correctCount = 0;
    question.statements.forEach((st) => {
      // userAnswer lưu dạng: { a: "true", b: "false", ... }
      if (userAnswer && userAnswer[st.id] === String(st.correct)) {
        correctCount++;
      }
    });

    // Thang điểm THPT mới cho câu Đúng/Sai
    if (correctCount === 1) score = 0.1;
    else if (correctCount === 2) score = 0.25;
    else if (correctCount === 3) score = 0.5;
    else if (correctCount === 4) score = 1.0;

    if (correctCount === 4) status = "correct";
    else if (correctCount > 0) status = "partial";
  } else if (question.type === "short-answer") {
    if (userAnswer) {
      // Chuẩn hóa: xóa khoảng trắng, đổi phẩy thành chấm
      const normalize = (str) =>
        str.toString().trim().toLowerCase().replace(/,/g, ".");
      const normUser = normalize(userAnswer);
      const normAccept = (question.acceptedAnswers || [question.answer]).map(
        normalize,
      );

      if (normAccept.includes(normUser)) {
        score = question.score || 0.5;
        status = "correct";
      }
    }
  } else if (question.type === "fill-blank") {
    let correctCount = 0;
    const totalBlanks = question.blanks.length;

    question.blanks.forEach((b) => {
      if (userAnswer && userAnswer[b.id] === b.correctAnswerId) {
        correctCount++;
      }
    });

    if (correctCount === totalBlanks) status = "correct";
    else if (correctCount > 0) status = "partial";

    score = ((question.score || 1) / totalBlanks) * correctCount;
  }

  return { score, status };
}

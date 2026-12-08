// Nơi đăng ký các môn học
const subjectConfigs = {
  toan: () => import("./subjects/toan/config.js"),
  "vat-ly": () => import("./subjects/vat-ly/config.js"),
  "hoa-hoc": () => import("./subjects/hoa-hoc/config.js"),
  "sinh-hoc": () => import("./subjects/sinh-hoc/config.js"),
  "tin-hoc": () => import("./subjects/tin-hoc/config.js"),
  "lich-su": () => import("./subjects/lich-su/config.js"),
  "dia-ly": () => import("./subjects/dia-ly/config.js"),
  "tieng-anh": () => import("./subjects/tieng-anh/config.js"),
};

export async function loadSubjects() {
  const subjects = [];
  for (const [id, loadConfig] of Object.entries(subjectConfigs)) {
    try {
      const module = await loadConfig();
      subjects.push(module.default);
    } catch (error) {
      console.error(`Lỗi khi tải config môn ${id}:`, error);
    }
  }
  return subjects;
}

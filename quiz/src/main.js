import { loadSubjects } from "./subjects-loader.js";
import { loadSubject } from "./pages/subject.js";
import { loadProfile } from "./pages/profile.js";

// Khôi phục cỡ chữ
const savedFontScale = localStorage.getItem("app_font_scale") || "4";
document.documentElement.setAttribute("data-font-scale", savedFontScale);
// Khôi phục cài đặt âm thanh (Mặc định là bật)
if (!localStorage.getItem("app_sound")) {
  localStorage.setItem("app_sound", "on");
}
if (!localStorage.getItem("app_shuffle")) {
  localStorage.setItem("app_shuffle", "on"); // Mặc định bật
}
// Bộ Icon cho 8 môn học
const SUBJECT_ICONS = {
  toan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="8" y2="18.01"/><line x1="12" y1="18" x2="12" y2="18.01"/><line x1="16" y1="18" x2="16" y2="18.01"/></svg>`,
  "vat-ly": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5z"/></svg>`,
  "hoa-hoc": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6L4 19a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M6 15h12"/></svg>`,
  "sinh-hoc": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  "tin-hoc": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  "lich-su": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  "dia-ly": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  "tieng-anh": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
};

async function initApp() {
  const appDiv = document.getElementById("app");

  // Khôi phục Dark Mode
  const savedTheme = localStorage.getItem("app_theme");
  if (savedTheme === "dark") document.body.classList.add("dark-mode");

  appDiv.innerHTML =
    "<p style='text-align:center; margin-top:50px;'>Đang tải...</p>";

  try {
    const subjects = await loadSubjects();
    appDiv.innerHTML = "";

    // 1. HEADER TRÊN CÙNG
    const topbar = document.createElement("div");
    topbar.className = "topbar";
    topbar.innerHTML = `
      <div class="topbar-left">
        <button class="btn-home">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Home
        </button>
      </div>
      <div class="topbar-right">
        <button class="btn-profile">
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Hồ sơ
        </button>
        <button class="btn-settings" id="btn-open-settings">
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          Cài đặt
        </button>
      </div>
    `;
    appDiv.appendChild(topbar);

    // 2. TIÊU ĐỀ & GRID MÔN HỌC
    const mainContent = document.createElement("div");
    mainContent.className = "main-content";
    mainContent.innerHTML = `<h1 class="home-title">Chọn môn học</h1>`;

    const grid = document.createElement("div");
    grid.className = "subject-grid";

    subjects.forEach((sub) => {
      const card = document.createElement("div");
      card.className = "subject-card";

      const iconSvg = SUBJECT_ICONS[sub.id] || SUBJECT_ICONS["dia-ly"];
      const examCountText =
        sub.exams && sub.exams.length > 0
          ? `${sub.exams.length} đề`
          : "Chưa có đề";

      card.innerHTML = `
        <div class="subject-icon-wrapper">
          ${iconSvg}
        </div>
        <h2>${sub.name}</h2>
        <p>${examCountText}</p>
      `;

      card.onclick = () => loadSubject(appDiv, sub);
      grid.appendChild(card);
    });

    mainContent.appendChild(grid);
    appDiv.appendChild(mainContent);

    // 3. MODAL CÀI ĐẶT
    const modalBackdrop = document.createElement("div");
    modalBackdrop.className = "modal-backdrop";
    const isDark = document.body.classList.contains("dark-mode");

    modalBackdrop.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2 style="margin:0; font-size:1.25rem;">Cài đặt</h2>
          <button class="btn-close-modal">&times;</button>
        </div>
        
        <div class="setting-row">
          <span>Chế độ tối (Dark Mode)</span>
          <label class="switch">
            <input type="checkbox" id="toggle-dark-mode" ${isDark ? "checked" : ""}>
            <span class="slider"></span>
          </label>
        </div>

        <!-- THÊM PHẦN CHỈNH CỠ CHỮ -->
        <div style="margin-bottom: 1.25rem;">
          <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;">
            <span>Cỡ chữ</span>
            <span style="color:var(--primary); font-weight:bold;" id="font-size-label">Trung bình</span>
          </div>
          <input type="range" id="font-scale-range" min="1" max="6" step="1" value="${savedFontScale}">
          <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:#64748b; margin-top:5px;">
            <span>Nhỏ</span>
            <span>Lớn</span>
          </div>
        </div>
                <!-- THÊM PHẦN ÂM THANH -->
        <div class="setting-row">
          <span>Hiệu ứng âm thanh</span>
          <label class="switch">
            <input type="checkbox" id="toggle-sound" ${localStorage.getItem("app_sound") !== "off" ? "checked" : ""}>
            <span class="slider"></span>
          </label>
        </div>
                <!-- THÊM PHẦN XÁO TRỘN -->
        <div class="setting-row">
          <span>Xáo trộn đề thi</span>
          <label class="switch">
            <input type="checkbox" id="toggle-shuffle" ${localStorage.getItem("app_shuffle") !== "off" ? "checked" : ""}>
            <span class="slider"></span>
          </label>
        </div>

      </div>
    `;
    document.body.appendChild(modalBackdrop);

    document.getElementById("btn-open-settings").onclick = () =>
      modalBackdrop.classList.add("show");
    modalBackdrop.querySelector(".btn-close-modal").onclick = () =>
      modalBackdrop.classList.remove("show");
    modalBackdrop.onclick = (e) => {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove("show");
    };

    document.getElementById("toggle-dark-mode").onchange = (e) => {
      if (e.target.checked) {
        document.body.classList.add("dark-mode");
        localStorage.setItem("app_theme", "dark");
      } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem("app_theme", "light");
      }
    };
    // Xử lý bật/tắt âm thanh
    document.getElementById("toggle-sound").onchange = (e) => {
      if (e.target.checked) {
        localStorage.setItem("app_sound", "on"); // Lưu là BẬT
      } else {
        localStorage.setItem("app_sound", "off"); // Lưu là TẮT
      }
      // Xử lý xáo trộn
      if (!localStorage.getItem("app_shuffle"))
        localStorage.setItem("app_shuffle", "on");

      document.getElementById("toggle-shuffle").onchange = (e) => {
        localStorage.setItem("app_shuffle", e.target.checked ? "on" : "off");
      };
    };
    // Xử lý thanh trượt cỡ chữ
    const fontRange = document.getElementById("font-scale-range");
    const fontLabel = document.getElementById("font-size-label");

    // Cập nhật mảng thành 6 phần tử
    const labels = [
      "Rất nhỏ",
      "Nhỏ",
      "Hơi nhỏ",
      "Trung bình",
      "Lớn",
      "Rất lớn",
    ];

    // Cập nhật label ban đầu
    fontLabel.textContent = labels[parseInt(savedFontScale) - 1];

    fontRange.oninput = (e) => {
      const val = e.target.value;
      document.documentElement.setAttribute("data-font-scale", val);
      fontLabel.textContent = labels[parseInt(val) - 1];
      localStorage.setItem("app_font_scale", val);
    };

    // Hiệu ứng nút Home (chỉ reload lại trang)
    document.querySelector(".btn-home").onclick = () =>
      window.location.reload();

    // THÊM ĐOẠN NÀY ĐỂ KẾT NỐI NÚT HỒ SƠ
    document.querySelector(".btn-profile").onclick = () => {
      // Ẩn Topbar và Grid trang chủ, load trang Hồ sơ
      topbar.style.display = "none";
      mainContent.style.display = "none";
      loadProfile(appDiv);
    };
  } catch (error) {
    appDiv.innerHTML = `<p style="color:red">Lỗi: ${error.message}</p>`;
  }
}

initApp();

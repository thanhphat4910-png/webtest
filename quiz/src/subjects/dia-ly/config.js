export default {
  id: "dia-ly",
  name: "Địa lý",
  icon: "globe",
  color: "#0891b2",
  features: {
    latex: false,
    chart: true,
    table: true,
    map: true,
    calculator: true,
  },
  // Thêm danh sách đề thi ở đây
  exams: [
    {
      id: "giua-ky-1",
      title: "Đề cương ôn tập giữa kì I môn Địa lí lớp 11",
      path: "./src/subjects/dia-ly/data/giua-ky-1.json",
      duration: 45,
    },
  ],
};

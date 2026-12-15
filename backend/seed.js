const path = require("node:path");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const sharp = require("sharp");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const User = require("./models/userModel");
const Diary = require("./models/diaryModel");
const Comment = require("./models/commentModel");
const { prepareCover } = require("./services/diaryCoverService");

const DEMO_PASSWORD = "Password123!";

async function createSampleCover({ top, bottom, accent, sun }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${top}" />
      <stop offset="100%" stop-color="${bottom}" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#sky)" />
  <circle cx="960" cy="210" r="88" fill="${sun}" opacity="0.9" />
  <path d="M0 520 Q320 400 640 490 T1280 460 L1280 720 L0 720 Z" fill="${accent}" opacity="0.65" />
  <path d="M0 590 Q380 490 760 570 T1280 540 L1280 720 L0 720 Z" fill="${accent}" opacity="0.9" />
</svg>`;

  let pngBuffer;
  try {
    pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  } catch {
    pngBuffer = await sharp({
      create: { width: 1280, height: 720, channels: 3, background: top },
    })
      .png()
      .toBuffer();
  }

  return prepareCover({ buffer: pngBuffer });
}

function makeUtcDate(now, monthOffset, preferredDay) {
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth();
  const firstOfTarget = new Date(
    Date.UTC(baseYear, baseMonth + monthOffset, 1),
  );
  const year = firstOfTarget.getUTCFullYear();
  const month = firstOfTarget.getUTCMonth();

  const maxDay =
    monthOffset === 0
      ? now.getUTCDate()
      : new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const day = Math.max(1, Math.min(preferredDay, maxDay));
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
}

function makeCreatedAt(now, diaryDate, hourOffset, uniqueIndex) {
  const targetMs = diaryDate.getTime() + hourOffset * 3600 * 1000;
  const ceilingMs = now.getTime() - (60 - uniqueIndex) * 60 * 1000;
  return new Date(Math.min(targetMs, ceilingMs));
}

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to run seed script in production environment");
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required in backend/.env");
  }

  const now = new Date();
  await mongoose.connect(process.env.MONGO_URI);

  try {
    await Promise.all([User.init(), Diary.init(), Comment.init()]);

    await Comment.deleteMany({});
    await Diary.deleteMany({});
    await User.deleteMany({});

    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

    const userSpecs = [
      {
        key: "minhanh",
        username: "minhanh",
        email: "minhanh@example.com",
        password: hashedPassword,
        fullName: "Nguyễn Minh Anh",
      },
      {
        key: "hoangnam",
        username: "hoangnam",
        email: "hoangnam@example.com",
        password: hashedPassword,
        fullName: "Trần Hoàng Nam",
      },
      {
        key: "thaochi",
        username: "thaochi",
        email: "thaochi@example.com",
        password: hashedPassword,
        fullName: "Lê Thảo Chi",
      },
    ];

    const usersByKey = {};
    for (const spec of userSpecs) {
      const { key, ...doc } = spec;
      usersByKey[key] = await User.create(doc);
    }

    const coverPalettes = [
      { top: "#ff9a76", bottom: "#ffd3b6", accent: "#355c7d", sun: "#fff1c1" },
      { top: "#4a6fa5", bottom: "#c0d6df", accent: "#166088", sun: "#f7d08a" },
      { top: "#2b5876", bottom: "#4e4376", accent: "#1e2a38", sun: "#f9c784" },
      { top: "#56ab2f", bottom: "#a8e063", accent: "#2c5e1a", sun: "#fff59d" },
      { top: "#e96443", bottom: "#904e95", accent: "#3b234a", sun: "#ffe29a" },
      { top: "#3a6186", bottom: "#89253e", accent: "#22182b", sun: "#f6d365" },
      { top: "#6190e8", bottom: "#a7bfe8", accent: "#2b4570", sun: "#fff8d6" },
      { top: "#11998e", bottom: "#38ef7d", accent: "#104f47", sun: "#fef9c3" },
      { top: "#ee9ca7", bottom: "#ffdde1", accent: "#6d3b47", sun: "#fffdf0" },
      { top: "#485563", bottom: "#29323c", accent: "#161b22", sun: "#e2e8f0" },
    ];

    // 24 diaries: minhanh (14: 7 public, 7 private, 6 covers), hoangnam (5: 4 public, 1 private, 2 covers), thaochi (5: 4 public, 1 private, 2 covers)
    const diarySpecs = [
      // --- minhanh: tháng hiện tại (9 bài, đủ 6 mood: happy x3, excited x2, neutral x1, sad x1, angry x1, anxious x1) ---
      {
        key: "ma_cur_1",
        owner: "minhanh",
        monthOffset: 0,
        day: 1,
        hour: 8,
        mood: "excited",
        isPublic: true,
        coverIndex: 0,
        title: "Sáng đầu tháng với ly cà phê sữa đá",
        content:
          "Hôm nay mình dậy sớm hơn thường lệ để pha một ly cà phê sữa đá rồi ngồi ngoài ban công đón nắng. Không khí buổi sáng dịu nhẹ khiến mình tràn đầy hứng khởi cho những kế hoạch mới trong tháng.",
      },
      {
        key: "ma_cur_2",
        owner: "minhanh",
        monthOffset: 0,
        day: 3,
        hour: 19,
        mood: "happy",
        isPublic: true,
        coverIndex: 1,
        title: "Chuyến đi Đà Lạt cuối tuần đầy sương mù",
        content:
          "Cuối cùng cũng sắp xếp được hai ngày lên Đà Lạt cùng nhóm bạn thân. Buổi tối tụi mình đi bộ quanh hồ Xuân Hương, uống sữa đậu nành nóng và kể cho nhau nghe đủ thứ chuyện vui.",
      },
      {
        key: "ma_cur_3",
        owner: "minhanh",
        monthOffset: 0,
        day: 5,
        hour: 21,
        mood: "anxious",
        isPublic: false,
        coverIndex: 2,
        title: "Áp lực trước buổi bảo vệ dự án",
        content:
          "Tài liệu thuyết trình vẫn còn vài phần cần chỉnh sửa lại số liệu cho khớp. Mình hơi lo lắng không biết ngày mai phản biện có suôn sẻ không, nhưng tự nhủ phải ngủ sớm để đầu óc tỉnh táo.",
      },
      {
        key: "ma_cur_4",
        owner: "minhanh",
        monthOffset: 0,
        day: 7,
        hour: 17,
        mood: "angry",
        isPublic: false,
        title: "Bực mình vì kẹt xe giữa trời mưa",
        content:
          "Tan làm đúng lúc trời đổ mưa lớn nên đoạn ngã tư kẹt cứng gần một tiếng đồng hồ. Về đến nhà giày ướt sũng khiến tâm trạng tụt hẳn, phải tắm nước ấm mới thấy dễ chịu lại đôi chút.",
      },
      {
        key: "ma_cur_5",
        owner: "minhanh",
        monthOffset: 0,
        day: 9,
        hour: 18,
        mood: "happy",
        isPublic: true,
        title: "Hoàn thành cột mốc đầu tiên của dự án",
        content:
          "Sau nhiều ngày tập trung sửa lỗi và kiểm thử, bản demo của dự án đã chạy mượt mà đúng như mong đợi. Cả nhóm rủ nhau đi ăn lẩu nhẹ nhàng để ăn mừng thành quả nhỏ này.",
      },
      {
        key: "ma_cur_6",
        owner: "minhanh",
        monthOffset: 0,
        day: 11,
        hour: 20,
        mood: "sad",
        isPublic: false,
        coverIndex: 3,
        title: "Chiều mưa buồn nhớ nhà",
        content:
          "Ngoài trời mưa rả rích từ trưa tới tối làm căn phòng trọ trở nên yên ắng lạ thường. Tự nhiên nhớ mâm cơm nóng của mẹ ở quê và tiếng cười nói rộn ràng mỗi dịp cuối tuần.",
      },
      {
        key: "ma_cur_7",
        owner: "minhanh",
        monthOffset: 0,
        day: 12,
        hour: 7,
        mood: "neutral",
        isPublic: true,
        title: "Một ngày làm việc bình lặng và đọc sách",
        content:
          "Công việc hôm nay trôi qua đều đặn, không có biến cố gì lớn. Buổi tối mình dành một tiếng đọc tiếp cuốn sách về thói quen sống tối giản và ghi chú vài ý hay.",
      },
      {
        key: "ma_cur_8",
        owner: "minhanh",
        monthOffset: 0,
        day: 14,
        hour: 6,
        mood: "excited",
        isPublic: true,
        coverIndex: 4,
        title: "Chạy bộ 5km quanh công viên buổi sáng",
        content:
          "Lần đầu tiên mình giữ được nhịp chạy bộ liên tục suốt 5km mà không phải đi bộ nghỉ giữa chừng. Cảm giác hít thở không khí trong lành lúc bình minh thật sự rất đáng giá.",
      },
      {
        key: "ma_cur_9",
        owner: "minhanh",
        monthOffset: 0,
        day: 15,
        hour: 10,
        mood: "happy",
        isPublic: false,
        title: "Ghi chú riêng cho tuần mới",
        content:
          "Hôm nay sắp xếp lại bàn làm việc gọn gàng hơn và lên danh sách ba việc ưu tiên cho tuần tới. Khi mọi thứ rõ ràng trên giấy, mình cảm thấy nhẹ nhõm và tự tin hơn hẳn.",
      },

      // --- minhanh: tháng trước (4 bài: neutral x2, excited x1, sad x1) ---
      {
        key: "ma_prev_1",
        owner: "minhanh",
        monthOffset: -1,
        day: 4,
        hour: 9,
        mood: "neutral",
        isPublic: false,
        title: "Tổng kết chi tiêu đầu tháng",
        content:
          "Ngồi rà soát lại các khoản chi tiêu tháng vừa rồi và đặt hạn mức cho ăn uống, cà phê cũng như mua sách. Mọi thứ ở mức ổn định dù vẫn cần tiết kiệm thêm một chút.",
      },
      {
        key: "ma_prev_2",
        owner: "minhanh",
        monthOffset: -1,
        day: 11,
        hour: 15,
        mood: "excited",
        isPublic: true,
        coverIndex: 5,
        title: "Hội sách cuối tuần và những cuốn sách mới",
        content:
          "Lang thang cả buổi chiều ở hội sách cũ, mình tìm được hai cuốn tiểu thuyết bản in đầu tiên rất đẹp. Ngồi đọc thử vài trang ở quán cà phê gần đó mà quên cả giờ về.",
      },
      {
        key: "ma_prev_3",
        owner: "minhanh",
        monthOffset: -1,
        day: 18,
        hour: 22,
        mood: "sad",
        isPublic: false,
        title: "Chia tay người đồng nghiệp thân thiết",
        content:
          "Hôm nay là ngày làm việc cuối cùng của anh trưởng nhóm trước khi chuyển sang thành phố khác. Bữa tiệc nhỏ cuối ngày có nhiều tiếng cười nhưng lúc ra về ai cũng thấy hụt hẫng.",
      },
      {
        key: "ma_prev_4",
        owner: "minhanh",
        monthOffset: -1,
        day: 25,
        hour: 20,
        mood: "neutral",
        isPublic: true,
        title: "Dọn dẹp góc học tập cuối tháng",
        content:
          "Mình dành buổi tối cuối tuần lau dọn lại giá sách, phân loại tài liệu cũ và thay ga giường mới. Không gian thoáng đãng giúp tinh thần thư thái hơn nhiều.",
      },

      // --- minhanh: 2 tháng trước (1 bài: happy) ---
      {
        key: "ma_prev2_1",
        owner: "minhanh",
        monthOffset: -2,
        day: 16,
        hour: 19,
        mood: "happy",
        isPublic: false,
        title: "Bữa cơm sum họp đầu thu",
        content:
          "Cuối tuần tranh thủ về thăm gia đình và tự tay nấu món cá kho tộ cả nhà đều thích. Ngồi quây quần bên mâm cơm nghe ba mẹ kể chuyện hàng xóm thấy thật bình yên.",
      },

      // --- hoangnam: 5 bài (4 public, 1 private; 2 covers) ---
      {
        key: "hn_1",
        owner: "hoangnam",
        monthOffset: 0,
        day: 2,
        hour: 8,
        mood: "happy",
        isPublic: true,
        coverIndex: 6,
        title: "Quán cà phê yên tĩnh góc phố cũ",
        content:
          "Tìm được một quán cà phê nhỏ nằm sâu trong con hẻm có nhiều cây xanh và nhạc jazz nhẹ. Ngồi đây viết code và đọc tài liệu suốt buổi sáng mà không bị phân tâm.",
      },
      {
        key: "hn_2",
        owner: "hoangnam",
        monthOffset: 0,
        day: 6,
        hour: 18,
        mood: "excited",
        isPublic: true,
        title: "Bứt tốc chạy bộ vượt kỷ lục cá nhân",
        content:
          "Hôm nay mình thử tăng tốc ở hai vòng cuối quanh bờ hồ và rút ngắn được gần ba phút so với tuần trước. Đôi chân hơi mỏi nhưng cảm giác chinh phục bản thân cực kỳ đã.",
      },
      {
        key: "hn_3",
        owner: "hoangnam",
        monthOffset: 0,
        day: 10,
        hour: 21,
        mood: "anxious",
        isPublic: false,
        coverIndex: 7,
        title: "Suy nghĩ về kế hoạch chuyển việc năm tới",
        content:
          "Mình đang phân vân giữa việc ở lại môi trường hiện tại để học thêm quản lý dự án hay thử sức ở một công ty sản phẩm mới. Cần viết rõ ưu nhược điểm ra giấy trước khi quyết định.",
      },
      {
        key: "hn_4",
        owner: "hoangnam",
        monthOffset: 0,
        day: 13,
        hour: 16,
        mood: "neutral",
        isPublic: true,
        title: "Sửa lại chiếc xe đạp cũ sau cơn mưa",
        content:
          "Tranh thủ buổi chiều rảnh rỗi mang xe đi tra dầu xích và thay má phanh sau mấy ngày đi mưa. Chạy thử một vòng thấy xe êm ru như mới.",
      },
      {
        key: "hn_5",
        owner: "hoangnam",
        monthOffset: -1,
        day: 20,
        hour: 11,
        mood: "happy",
        isPublic: true,
        title: "Ký ức bình minh trên đồi thông Đà Lạt",
        content:
          "Mở lại album ảnh cũ thấy nhớ cái lạnh se sắt buổi sớm ở Đà Lạt và mùi nhựa thông thoang thoảng trong gió. Chắc chắn sang năm sẽ quay lại một chuyến nữa.",
      },

      // --- thaochi: 5 bài (4 public, 1 private; 2 covers) ---
      {
        key: "tc_1",
        owner: "thaochi",
        monthOffset: 0,
        day: 4,
        hour: 14,
        mood: "happy",
        isPublic: true,
        coverIndex: 8,
        title: "Làm bánh chuối yến mạch cho buổi trà chiều",
        content:
          "Lần đầu thử công thức bánh chuối nướng không đường tinh luyện mà thành phẩm thơm nức cả gian bếp. Pha thêm ấm trà hoa cúc nữa là có ngay buổi chiều thư giãn.",
      },
      {
        key: "tc_2",
        owner: "thaochi",
        monthOffset: 0,
        day: 8,
        hour: 20,
        mood: "sad",
        isPublic: true,
        title: "Đêm mưa nghe lại bản nhạc cũ",
        content:
          "Cơn mưa rào bất chợt làm phố xá vắng hẳn đi, tự nhiên nghe lại playlist từ thời sinh viên mà thấy thời gian trôi nhanh quá. Có những kỷ niệm dù lâu rồi vẫn vẹn nguyên cảm xúc.",
      },
      {
        key: "tc_3",
        owner: "thaochi",
        monthOffset: 0,
        day: 11,
        hour: 9,
        mood: "excited",
        isPublic: true,
        coverIndex: 9,
        title: "Hoàn thành thử thách đọc 12 cuốn sách trong năm",
        content:
          "Cuối cùng mình cũng đọc xong trang cuối của cuốn sách thứ mười hai đúng kế hoạch đề ra hồi đầu năm. Cuốn mình tâm đắc nhất vẫn là tập tản văn về những chuyến đi.",
      },
      {
        key: "tc_4",
        owner: "thaochi",
        monthOffset: 0,
        day: 14,
        hour: 22,
        mood: "angry",
        isPublic: false,
        title: "Ghi chú riêng khi bị trễ hạn giao hàng",
        content:
          "Đặt nguyên liệu vẽ tranh từ đầu tuần để kịp làm quà tặng cuối tuần nhưng đơn hàng bị hoàn nhầm kho. Hơi bực nhưng đành chạy ra cửa hàng gần nhà mua tạm vậy.",
      },
      {
        key: "tc_5",
        owner: "thaochi",
        monthOffset: -1,
        day: 22,
        hour: 17,
        mood: "happy",
        isPublic: true,
        title: "Buổi workshop vẽ màu nước cùng bạn mới",
        content:
          "Dù nét cọ còn hơi run nhưng mọi người trong lớp đều rất thân thiện và động viên nhau. Mang bức tranh phong cảnh nhỏ về treo ở góc bàn làm việc nhìn thích mê.",
      },
    ];

    const diariesByKey = {};
    let coversCount = 0;

    for (let i = 0; i < diarySpecs.length; i++) {
      const spec = diarySpecs[i];
      const diaryDate = makeUtcDate(now, spec.monthOffset, spec.day);
      const createdAt = makeCreatedAt(now, diaryDate, spec.hour, i);

      let coverFields = {};
      if (spec.coverIndex !== undefined) {
        coverFields = await createSampleCover(coverPalettes[spec.coverIndex]);
        coversCount += 1;
      }

      diariesByKey[spec.key] = await Diary.create({
        userId: usersByKey[spec.owner]._id,
        title: spec.title,
        content: spec.content,
        mood: spec.mood,
        diaryDate,
        isPublic: spec.isPublic,
        ...coverFields,
        createdAt,
        updatedAt: createdAt,
      });
    }

    // 17 comments: 16 on public diaries + 1 self-comment on minhanh's private diary
    const commentSpecs = [
      {
        diaryKey: "ma_cur_1",
        author: "hoangnam",
        content: "Sáng sớm ngồi ban công uống cà phê sữa đá là nhất rồi!",
      },
      {
        diaryKey: "ma_cur_1",
        author: "thaochi",
        content: "Nghe thôi đã thấy không khí đầu tháng dễ chịu lắm luôn.",
      },
      {
        diaryKey: "ma_cur_1",
        author: "minhanh",
        content:
          "Cảm ơn hai bạn nhé, chúc cả nhà tháng mới thật nhiều năng lượng!",
      },
      {
        diaryKey: "ma_cur_2",
        author: "thaochi",
        content: "Ảnh bìa đẹp quá, Đà Lạt mùa này chắc lạnh lắm nhỉ?",
      },
      {
        diaryKey: "ma_cur_2",
        author: "minhanh",
        content:
          "Tối xuống khoảng 15 độ đó Chi, uống ly sữa đậu nành nóng là vừa chuẩn.",
      },
      {
        diaryKey: "ma_cur_5",
        author: "hoangnam",
        content: "Chúc mừng nhóm hoàn thành mốc đầu tiên của dự án nhé!",
      },
      {
        diaryKey: "ma_cur_8",
        author: "hoangnam",
        content: "Hôm nào rủ nhau chạy chung một buổi cuối tuần nha Minh Anh.",
      },
      {
        diaryKey: "ma_prev_2",
        author: "thaochi",
        content:
          "Mình cũng mê đi hội sách cũ lắm, tìm được bản in đầu là quá hời.",
      },
      {
        diaryKey: "hn_1",
        author: "minhanh",
        content:
          "Quán này ở khu nào vậy Nam? Cuối tuần mình ghé ngồi đọc sách thử.",
      },
      {
        diaryKey: "hn_1",
        author: "hoangnam",
        content:
          "Ở gần công viên trung tâm đó, mình nhắn địa chỉ cụ thể cho nhé.",
      },
      {
        diaryKey: "hn_2",
        author: "thaochi",
        content: "Rút ngắn gần ba phút là tiến bộ nhanh lắm luôn đó!",
      },
      {
        diaryKey: "hn_5",
        author: "minhanh",
        content: "Bình minh ở đồi thông đúng là khung cảnh đi một lần nhớ mãi.",
      },
      {
        diaryKey: "tc_1",
        author: "minhanh",
        content:
          "Nhìn màu bánh đẹp quá, hôm nào chia sẻ công thức với nha Chi!",
      },
      {
        diaryKey: "tc_1",
        author: "thaochi",
        content:
          "Dễ làm lắm, chỉ cần chuối chín, yến mạch và một chút mật ong thôi.",
      },
      {
        diaryKey: "tc_2",
        author: "hoangnam",
        content: "Những tối mưa nghe nhạc cũ đúng là dễ hoài niệm thật.",
      },
      {
        diaryKey: "tc_3",
        author: "minhanh",
        content: "Ngưỡng mộ quá, mình mới đọc tới cuốn thứ tám thôi.",
      },
      // Self-comment on minhanh's private diary
      {
        diaryKey: "ma_cur_3",
        author: "minhanh",
        content:
          "Tự nhắc: sáng mai kiểm tra lại slide biểu đồ trước giờ trình bày 30 phút.",
      },
    ];

    for (let i = 0; i < commentSpecs.length; i++) {
      const spec = commentSpecs[i];
      const parentDiary = diariesByKey[spec.diaryKey];
      const candidateMs =
        parentDiary.createdAt.getTime() + (i + 1) * 5 * 60 * 1000;
      const ceilingMs = now.getTime() - (commentSpecs.length - i) * 1000;
      const commentTime = new Date(Math.min(candidateMs, ceilingMs));

      await Comment.create({
        diaryId: parentDiary._id,
        userId: usersByKey[spec.author]._id,
        content: spec.content,
        createdAt: commentTime,
        updatedAt: commentTime,
      });
    }

    const publicCount = diarySpecs.filter((d) => d.isPublic).length;
    const privateCount = diarySpecs.length - publicCount;

    console.log(`Seeded database "${mongoose.connection.name}" successfully:`);
    console.log(`- Users: ${userSpecs.length}`);
    console.log(
      `- Diaries: ${diarySpecs.length} (${publicCount} public, ${privateCount} private, ${coversCount} with covers)`,
    );
    console.log(`- Comments: ${commentSpecs.length}`);
    console.log("Demo accounts (password for all: Password123!):");
    for (const u of userSpecs) {
      console.log(`  * ${u.email} (${u.username} - ${u.fullName})`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});

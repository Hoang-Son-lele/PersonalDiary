const Diary = require("../models/diaryModel");
const User = require("../models/userModel");
const { checkDiaryAccess } = require("../utils/diaryAccess");

// Tạo điều kiện lọc cho danh sách nhật ký công khai
async function buildPublicFilter(query) {
    const filter = { isPublic: true };
    const search = query.search?.trim() || "";

    if (query.mood) {
        filter.mood = query.mood;
    }

    if (!search) {
        return filter;
    }

    // Escape ký tự đặc biệt trước khi tạo regex tìm kiếm
    const keyword = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: keyword, $options: "i" };

    // Tìm thêm các tác giả khớp tên hoặc username
    const matchingUsers = await User.find({
        $or: [{ fullName: regex }, { username: regex }]
    })
        .select("_id")
        .lean();

    filter.$or = [{ title: regex }, { content: regex }];

    if (matchingUsers.length > 0) {
        filter.$or.push({ userId: { $in: matchingUsers.map((u) => u._id) } });
    }

    return filter;
}

// 1. Lấy danh sách nhật ký công khai (có tìm kiếm, lọc cảm xúc và phân trang)
const getPublicDiaries = async (query) => {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);
    const skip = (page - 1) * limit;

    const filter = await buildPublicFilter(query);

    // Chạy song song truy vấn danh sách và đếm tổng số bài
    const [diaries, total] = await Promise.all([
        Diary.find(filter)
            .populate("userId", "username fullName avatar")
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit),
        Diary.countDocuments(filter)
    ]);

    return {
        diaries,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// 2. Xem chi tiết nhật ký (chặn 403 nếu là bài riêng tư của người khác)
const getDiaryById = async (diaryId, userId) => {
    const diary = await checkDiaryAccess(diaryId, userId);

    // Lấy thông tin tác giả sau khi đã xác nhận quyền xem
    await diary.populate("userId", "username fullName avatar");

    return diary;
};

module.exports = {
    getPublicDiaries,
    getDiaryById
};

const Diary = require("../models/diaryModel");
const { checkDiaryAccess } = require("../utils/diaryAccess");


// 1. Lấy danh sách nhật ký công khai
const getPublicDiaries = async (query) => {
    const search = query.search?.trim() || "";

    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    const skip = (page - 1) * limit;

    // Chỉ lấy bài công khai
    const filter = {
        isPublic: true
    };

    // Tìm kiếm theo tiêu đề hoặc nội dung
    if (search) {
        const keyword = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            {
                title: {
                    $regex: keyword,
                    $options: "i"
                }
            },
            {
                content: {
                    $regex: keyword,
                    $options: "i"
                }
            }
        ];
    }

    // Lấy dữ liệu
    const diaries = await Diary.find(filter)
        .populate("userId", "username fullName avatar")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit);

    // Đếm tổng số bài phù hợp
    const total = await Diary.countDocuments(filter);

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


// 2. Xem chi tiết nhật ký
const getDiaryById = async (diaryId, userId) => {
    const diary = await checkDiaryAccess(diaryId, userId);

    // Lấy thông tin tác giả sau khi kiểm tra quyền
    await diary.populate(
        "userId",
        "username fullName avatar"
    );

    return diary;
};


module.exports = {
    getPublicDiaries,
    getDiaryById
};
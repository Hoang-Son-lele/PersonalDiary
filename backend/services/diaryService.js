const Diary = require("../models/diaryModel");
const Comment = require("../models/commentModel");
const { prepareCover } = require("./diaryCoverService");
const createError = require("../utils/createError");


// Kiểm tra bài nhật ký và quyền sở hữu
const checkDiaryOwner = async (diaryId, userId) => {
    const diary = await Diary.findById(diaryId);

    if (!diary) {
        throw createError("Diary not found", 404);
    }

    if (diary.userId.toString() !== userId.toString()) {
        throw createError("Permission denied", 403);
    }

    return diary;
};


// 1. Lấy danh sách nhật ký cá nhân
const getMyDiaries = async (userId, query) => {
    const filter = {
        userId: userId
    };

    if (query.isPublic !== undefined) {
        filter.isPublic = query.isPublic === "true";
    }

    const diaries = await Diary.find(filter)
        .sort({ createdAt: -1 });

    return diaries;
};


// 2. Tạo nhật ký
const createDiary = async (userId, data, file) => {
    const {
        title,
        content,
        mood,
        diaryDate,
        isPublic
    } = data;

    const coverFields = file ? await prepareCover(file) : {};

    const diary = await Diary.create({
        userId,
        title,
        content,
        mood,
        diaryDate,
        isPublic,
        ...coverFields
    });

    return diary;
};


// 3. Cập nhật nhật ký
const updateDiary = async (diaryId, userId, data, file) => {
    const diary = await checkDiaryOwner(diaryId, userId);

    diary.title = data.title;
    diary.content = data.content;
    diary.mood = data.mood;
    diary.diaryDate = data.diaryDate;

    if (file) {
        Object.assign(diary, await prepareCover(file));
    } else if (data.removeCover) {
        diary.hasCover = false;
        diary.cover = undefined;
        diary.thumbnail = undefined;
    }

    await diary.save();

    return diary;
};


// 4. Thay đổi trạng thái hiển thị
const changeVisibility = async (diaryId, userId, data) => {
    const diary = await checkDiaryOwner(diaryId, userId);

    diary.isPublic = data.isPublic;

    await diary.save();

    return diary;
};


// 5. Xóa nhật ký
const deleteDiary = async (diaryId, userId) => {
    const diary = await checkDiaryOwner(diaryId, userId);

    // Xóa tất cả bình luận thuộc bài nhật ký
    await Comment.deleteMany({
        diaryId: diary._id
    });

    // Xóa bài nhật ký
    await diary.deleteOne();

    return {
        _id: diary._id
    };
};


module.exports = {
    getMyDiaries,
    createDiary,
    updateDiary,
    changeVisibility,
    deleteDiary
};
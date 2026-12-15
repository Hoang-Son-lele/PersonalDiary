const Diary = require("../models/diaryModel");
const createError = require("./createError");

// Kiểm tra bài nhật ký tồn tại và quyền xem (công khai hoặc chính chủ)
async function checkDiaryAccess(diaryId, userId) {
    const diary = await Diary.findById(diaryId);

    if (!diary) {
        throw createError("Diary not found", 404);
    }

    const isOwner = userId && diary.userId.toString() === userId.toString();

    if (!diary.isPublic && !isOwner) {
        throw createError("This diary is private", 403);
    }

    return diary;
}

module.exports = { checkDiaryAccess };

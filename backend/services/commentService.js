const Comment = require("../models/commentModel");
const Diary = require("../models/diaryModel");


// Kiểm tra quyền truy cập nhật ký
const checkDiaryAccess = async (diaryId, userId) => {
    const diary = await Diary.findById(diaryId);

    // Kiểm tra bài viết tồn tại
    if (!diary) {
        const error = new Error("Diary not found");
        error.statusCode = 404;
        throw error;
    }

    // Kiểm tra chủ sở hữu bài viết
    const isOwner =
        userId &&
        diary.userId.toString() === userId.toString();

    // Bài riêng tư và không phải chủ sở hữu
    if (!diary.isPublic && !isOwner) {
        const error = new Error("This diary is private");
        error.statusCode = 403;
        throw error;
    }

    return diary;
};


// 1. Lấy danh sách bình luận
const getComments = async (diaryId, userId) => {

    // Kiểm tra quyền truy cập bài viết
    await checkDiaryAccess(diaryId, userId);

    const comments = await Comment.find({
        diaryId
    })
        .populate("userId", "username fullName avatar")
        .sort({ createdAt: 1, _id: 1 });

    return comments;
};


// 2. Tạo bình luận
const createComment = async (diaryId, userId, data) => {

    // Kiểm tra quyền truy cập bài viết
    await checkDiaryAccess(diaryId, userId);

    const comment = await Comment.create({
        diaryId,
        userId,
        content: data.content
    });

    await comment.populate(
        "userId",
        "username fullName avatar"
    );

    return comment;
};


// 3. Xóa bình luận
const deleteComment = async (commentId, userId) => {

    // Kiểm tra bình luận tồn tại
    const comment = await Comment.findById(commentId);

    if (!comment) {
        const error = new Error("Comment not found");
        error.statusCode = 404;
        throw error;
    }

    // Kiểm tra bài viết và quyền truy cập
    const diary = await checkDiaryAccess(
        comment.diaryId,
        userId
    );

    // Kiểm tra chủ bình luận
    const isCommentOwner =
        comment.userId.toString() === userId.toString();

    // Kiểm tra chủ nhật ký
    const isDiaryOwner =
        diary.userId.toString() === userId.toString();

    // Không phải chủ bình luận hoặc chủ nhật ký
    if (!isCommentOwner && !isDiaryOwner) {
        const error = new Error("Permission denied");
        error.statusCode = 403;
        throw error;
    }

    // Xóa bình luận
    await comment.deleteOne();

    return {
        _id: comment._id
    };
};


module.exports = {
    getComments,
    createComment,
    deleteComment
};
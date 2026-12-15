const Comment = require("../models/commentModel");
const createError = require("../utils/createError");
const { checkDiaryAccess } = require("../utils/diaryAccess");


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
        throw createError("Comment not found", 404);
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
        throw createError("Permission denied", 403);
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
const commentService = require("../services/commentService");


// 1. Get comments
const getComments = async (req, res, next) => {
    try {
        const comments = await commentService.getComments(
            req.params.diaryId,
            req.user?.id
        );

        return res.status(200).json({
            success: true,
            message: "Get comments successfully",
            total: comments.length,
            data: comments
        });

    } catch (error) {
        next(error);
    }
};


// 2. Create comment
const createComment = async (req, res, next) => {
    try {
        const comment = await commentService.createComment(
            req.params.diaryId,
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Create comment successfully",
            data: comment
        });

    } catch (error) {
        next(error);
    }
};


// 3. Delete comment
const deleteComment = async (req, res, next) => {
    try {
        const result = await commentService.deleteComment(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Delete comment successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getComments,
    createComment,
    deleteComment
};
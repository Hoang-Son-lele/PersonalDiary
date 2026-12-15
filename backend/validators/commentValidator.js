const mongoose = require("mongoose");

// Validate nội dung bình luận
const validateCreateComment = (req, res, next) => {
    const { content } = req.body || {};

    const errors = {};

    if (typeof content !== "string" || !content.trim()) {
        errors.content = "Content is required";
    } else if (content.trim().length > 1000) {
        errors.content = "Content must not exceed 1000 characters";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body.content = content.trim();

    next();
};


// Validate ID bài nhật ký
const validateDiaryId = (req, res, next) => {
    const { diaryId } = req.params;

    if (!mongoose.isObjectIdOrHexString(diaryId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid diary ID"
        });
    }

    next();
};


// Validate ID bình luận
const validateCommentId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid comment ID"
        });
    }

    next();
};


module.exports = {
    validateCreateComment,
    validateDiaryId,
    validateCommentId
};
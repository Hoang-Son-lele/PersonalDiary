const { MOODS } = require("../constants/moodConstants");
const mongoose = require("mongoose");

const validateDiary = (req, res, next) => {
    const { title, content, isPublic, mood, diaryDate } = req.body || {};
    const errors = {};

    // Validate mood
    if (!MOODS.includes(mood)) {
        errors.mood = "Please select a valid mood";
    }

    // Validate diaryDate
    if (
        typeof diaryDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(diaryDate)
    ) {
        errors.diaryDate = "Diary date must be YYYY-MM-DD";
    } else {
        const date = new Date(diaryDate);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== diaryDate
        ) {
            errors.diaryDate = "Diary date is invalid";
        }
    }

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
        errors.title = "Title is required";
    } else if (title.trim().length > 150) {
        errors.title = "Title must not exceed 150 characters";
    }

    // Validate content
    if (typeof content !== "string" || !content.trim()) {
        errors.content = "Content is required";
    } else if (content.trim().length > 10000) {
        errors.content = "Content must not exceed 10000 characters";
    }

    // Validate isPublic
    if (isPublic !== undefined && typeof isPublic !== "boolean") {
        errors.isPublic = "isPublic must be a boolean";
    }

    // Return all errors
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body.title = title.trim();
    req.body.content = content.trim();

    next();
};

// Validate trạng thái công khai / riêng tư
const validateVisibility = (req, res, next) => {
    const { isPublic } = req.body || {};

    if (typeof isPublic !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: {
                isPublic: "isPublic must be true or false"
            }
        });
    }

    next();
};


// Validate ID bài nhật ký
const validateDiaryId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid diary ID"
        });
    }

    next();
};


// Validate bộ lọc công khai / riêng tư
const validateDiaryFilter = (req, res, next) => {
    const { isPublic } = req.query;

    if (
        isPublic !== undefined &&
        isPublic !== "true" &&
        isPublic !== "false"
    ) {
        return res.status(400).json({
            success: false,
            message: "isPublic must be true or false"
        });
    }

    next();
};


module.exports = {
    validateCreateDiary: validateDiary,
    validateUpdateDiary: validateDiary,
    validateVisibility,
    validateDiaryId,
    validateDiaryFilter
};
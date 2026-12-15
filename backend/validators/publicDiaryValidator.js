const { MOODS } = require("../constants/moodConstants");

// Kiểm tra tham số truy vấn cho API lấy danh sách công khai (search, page, limit, mood)
const validatePublicDiaryQuery = (req, res, next) => {
    const { search, page, limit, mood } = req.query;

    const errors = {};

    // Validate search
    if (search !== undefined) {
        if (typeof search !== "string") {
            errors.search = "Search must be a string";
        } else if (search.trim().length > 150) {
            errors.search = "Search must not exceed 150 characters";
        }
    }

    // Validate page
    if (page !== undefined) {
        if (
            typeof page !== "string" ||
            !/^[1-9]\d*$/.test(page) ||
            !Number.isSafeInteger(Number(page)) ||
            Number(page) > 10000
        ) {
            errors.page = "Page must be an integer between 1 and 10000";
        }
    }

    // Validate limit
    if (limit !== undefined) {
        if (
            typeof limit !== "string" ||
            !/^[1-9]\d*$/.test(limit) ||
            Number(limit) > 100
        ) {
            errors.limit = "Limit must be an integer between 1 and 100";
        }
    }

    // Validate mood
    if (mood !== undefined && mood !== "" && !MOODS.includes(mood)) {
        errors.mood = "Invalid mood";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    next();
};

module.exports = {
    validatePublicDiaryQuery
};
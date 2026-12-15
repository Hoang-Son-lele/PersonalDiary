const diaryService = require("../services/diaryService");


// 1. Get my diaries
const getMyDiaries = async (req, res, next) => {
    try {
        const diaries = await diaryService.getMyDiaries(
            req.user.id,
            req.query
        );

        return res.status(200).json({
            success: true,
            message: "Get diaries successfully",
            total: diaries.length,
            data: diaries
        });

    } catch (error) {
        next(error);
    }
};


// 2. Create diary
const createDiary = async (req, res, next) => {
    try {
        const diary = await diaryService.createDiary(
            req.user.id,
            req.body,
            req.file
        );

        return res.status(201).json({
            success: true,
            message: "Create diary successfully",
            data: diary
        });

    } catch (error) {
        next(error);
    }
};


// 3. Update diary
const updateDiary = async (req, res, next) => {
    try {
        const diary = await diaryService.updateDiary(
            req.params.id,
            req.user.id,
            req.body,
            req.file
        );

        return res.status(200).json({
            success: true,
            message: "Update diary successfully",
            data: diary
        });

    } catch (error) {
        next(error);
    }
};


// 4. Change visibility
const changeVisibility = async (req, res, next) => {
    try {
        const diary = await diaryService.changeVisibility(
            req.params.id,
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Change visibility successfully",
            data: diary
        });

    } catch (error) {
        next(error);
    }
};


// 5. Delete diary
const deleteDiary = async (req, res, next) => {
    try {
        const result = await diaryService.deleteDiary(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Delete diary successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getMyDiaries,
    createDiary,
    updateDiary,
    changeVisibility,
    deleteDiary
};

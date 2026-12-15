const publicDiaryService = require(
    "../services/publicDiaryService"
);


// 1. Lấy nhật ký công khai
const getPublicDiaries = async (req, res, next) => {
    try {
        const result =
            await publicDiaryService.getPublicDiaries(
                req.query
            );

        return res.status(200).json({
            success: true,
            message: "Get public diaries successfully",
            data: result.diaries,
            pagination: result.pagination
        });

    } catch (error) {
        next(error);
    }
};


// 2. Xem chi tiết nhật ký
const getDiaryById = async (req, res, next) => {
    try {
        const diary =
            await publicDiaryService.getDiaryById(
                req.params.id,
                req.user?.id
            );

        return res.status(200).json({
            success: true,
            message: "Get diary successfully",
            data: diary
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getPublicDiaries,
    getDiaryById
};
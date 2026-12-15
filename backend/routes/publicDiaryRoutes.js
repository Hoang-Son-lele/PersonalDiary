const express = require("express");

const publicDiaryController = require(
    "../controllers/publicDiaryController"
);

const optionalAuthMiddleware = require(
    "../middlewares/optionalAuthMiddleware"
);

const {
    validatePublicDiaryQuery
} = require("../validators/publicDiaryValidator");

const {
    validateDiaryId
} = require("../validators/diaryValidator");

const { getDiaryCover } = require("../controllers/diaryCoverController");

const router = express.Router();


// Lấy danh sách nhật ký công khai (hỗ trợ ?search=, ?mood=, ?page=, ?limit=)
router.get(
    "/public",
    validatePublicDiaryQuery,
    publicDiaryController.getPublicDiaries
);


// Lấy ảnh bìa bài viết (kiểm tra quyền xem với bài riêng tư)
router.get("/:id/cover", optionalAuthMiddleware, validateDiaryId, getDiaryCover);


// Lấy chi tiết 1 bài viết (chặn 403 nếu là bài riêng tư của người khác)
router.get(
    "/:id",
    optionalAuthMiddleware,
    validateDiaryId,
    publicDiaryController.getDiaryById
);


module.exports = router;

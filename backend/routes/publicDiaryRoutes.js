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


// GET PUBLIC DIARIES
router.get(
    "/public",
    validatePublicDiaryQuery,
    publicDiaryController.getPublicDiaries
);


router.get("/:id/cover", optionalAuthMiddleware, validateDiaryId, getDiaryCover);


// GET DIARY DETAIL
router.get(
    "/:id",
    optionalAuthMiddleware,
    validateDiaryId,
    publicDiaryController.getDiaryById
);


module.exports = router;

const express = require("express");

const diaryController = require("../controllers/diaryController");
const { getMoodAnalytics } = require("../controllers/moodAnalyticsController");

const diaryUpload = require("../middlewares/diaryUpload");
const authMiddleware = require("../middlewares/authMiddleware");

const {
    validateCreateDiary,
    validateUpdateDiary,
    validateVisibility,
    validateDiaryId,
    validateDiaryFilter
} = require("../validators/diaryValidator");

const router = express.Router();


router.get("/me/moods", authMiddleware, getMoodAnalytics);


// GET MY DIARIES
router.get(
    "/me",
    authMiddleware,
    validateDiaryFilter,
    diaryController.getMyDiaries
);


// CREATE DIARY
router.post(
    "/",
    authMiddleware,
    diaryUpload,
    validateCreateDiary,
    diaryController.createDiary
);


// UPDATE DIARY
router.put(
    "/:id",
    authMiddleware,
    validateDiaryId,
    diaryUpload,
    validateUpdateDiary,
    diaryController.updateDiary
);


// CHANGE VISIBILITY
router.patch(
    "/:id/visibility",
    authMiddleware,
    validateDiaryId,
    validateVisibility,
    diaryController.changeVisibility
);


// DELETE DIARY
router.delete(
    "/:id",
    authMiddleware,
    validateDiaryId,
    diaryController.deleteDiary
);


module.exports = router;

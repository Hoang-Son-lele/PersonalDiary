const express = require("express");

const commentController = require("../controllers/commentController");

const authMiddleware = require("../middlewares/authMiddleware");

const optionalAuthMiddleware = require("../middlewares/optionalAuthMiddleware");

const {
    validateCreateComment,
    validateDiaryId,
    validateCommentId
} = require("../validators/commentValidator");

const router = express.Router();


// GET COMMENTS
router.get(
    "/diaries/:diaryId/comments",
    optionalAuthMiddleware,
    validateDiaryId,
    commentController.getComments
);


// CREATE COMMENT
router.post(
    "/diaries/:diaryId/comments",
    authMiddleware,
    validateDiaryId,
    validateCreateComment,
    commentController.createComment
);


// DELETE COMMENT
router.delete(
    "/comments/:id",
    authMiddleware,
    validateCommentId,
    commentController.deleteComment
);


module.exports = router;
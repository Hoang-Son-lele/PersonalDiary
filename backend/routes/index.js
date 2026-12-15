const express = require("express");

const authRoutes = require("./authRoutes");
const diaryRoutes = require("./diaryRoutes");
const publicDiaryRoutes = require("./publicDiaryRoutes");
const commentRoutes = require("./commentRoutes");

const router = express.Router();

// Authentication
router.use("/auth", authRoutes);

// Personal Diaries
router.use("/diaries", diaryRoutes);

// Public Diaries
router.use("/diaries", publicDiaryRoutes);

// Comments
router.use("/", commentRoutes);

module.exports = router;
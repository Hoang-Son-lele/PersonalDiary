const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
    {
        diaryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Diary",
            required: true,
            immutable: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            immutable: true
        },

        content: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Comment", commentSchema);
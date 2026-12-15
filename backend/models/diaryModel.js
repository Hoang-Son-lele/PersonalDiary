const { MOODS } = require("../constants/moodConstants");
const mongoose = require("mongoose");

const diarySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            immutable: true
        },

        title: {
            type: String,
            required: true
        },

        content: {
            type: String,
            required: true
        },

        hasCover: { type: Boolean, default: false },
        cover: { type: Buffer, select: false },
        thumbnail: { type: Buffer, select: false },

        mood: {
            type: String,
            enum: MOODS,
            default: null
        },

        diaryDate: {
            type: Date,
            default: Date.now
        },

        isPublic: {
            type: Boolean,
            required: true,
            default: false
        }
    },
    {
        timestamps: true,
        toJSON: {
            transform(document, result) {
                delete result.cover;
                delete result.thumbnail;
                return result;
            }
        }
    }
);

diarySchema.index({ userId: 1, diaryDate: 1, mood: 1 });

module.exports = mongoose.model("Diary", diarySchema);

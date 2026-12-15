const { Types } = require("mongoose");

const Diary = require("../models/diaryModel");
const { MOODS } = require("../constants/moodConstants");


async function getMonthlyCounts(userId, month) {
    const start = new Date(month + "-01T00:00:00Z");
    const end = new Date(start);

    end.setUTCMonth(end.getUTCMonth() + 1);

    const groups = await Diary.aggregate([
        {
            $match: {
                userId: new Types.ObjectId(userId),
                diaryDate: { $gte: start, $lt: end },
                mood: { $in: MOODS }
            }
        },
        {
            $group: {
                _id: "$mood",
                count: { $sum: 1 }
            }
        }
    ]);

    return Object.fromEntries(groups.map(({ _id, count }) => [_id, count]));
}


module.exports = { getMonthlyCounts };

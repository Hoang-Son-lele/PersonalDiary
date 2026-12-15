const { getMonthlyCounts } = require("../services/moodAnalyticsService");


async function getMoodAnalytics(req, res) {
    const { month } = req.query;

    if (typeof month !== "string" || !/^[0-9]{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
            success: false,
            message: "Month must be YYYY-MM"
        });
    }

    const data = await getMonthlyCounts(req.user.id, month);

    return res.json({ success: true, data });
}


module.exports = { getMoodAnalytics };

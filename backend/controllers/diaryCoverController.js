const Diary = require("../models/diaryModel");


async function getDiaryCover(req, res) {
    const access = [{ isPublic: true }];

    if (req.user) {
        access.push({ userId: req.user.id });
    }

    const field = req.query.size === "small" ? "thumbnail" : "cover";

    const diary = await Diary.findOne({
        _id: req.params.id,
        hasCover: true,
        $or: access
    }).select(field);

    res.set("Cache-Control", "private, no-store");

    if (!diary?.[field]) {
        return res.sendStatus(404);
    }

    res.type("image/webp").send(Buffer.from(diary[field]));
}


module.exports = { getDiaryCover };

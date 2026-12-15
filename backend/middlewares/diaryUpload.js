const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 8 * 1024 * 1024,
        files: 1,
        fields: 8,
        fieldSize: 50000
    }
}).single("cover");


function diaryUpload(req, res, next) {
    if (!req.is("multipart/form-data")) {
        return next();
    }

    upload(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: "Chỉ được tải một ảnh tối đa 8 MB."
            });
        }

        for (const field of ["isPublic", "removeCover"]) {
            const value = req.body[field];

            if (value === "true" || value === "false") {
                req.body[field] = value === "true";
            }
        }

        next();
    });
}


module.exports = diaryUpload;

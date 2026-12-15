const sharp = require("sharp");


async function prepareCover(file) {
    const image = sharp(file.buffer, { limitInputPixels: 50000000 });

    try {
        const { format } = await image.metadata();

        if (!["jpeg", "png", "webp"].includes(format)) {
            throw new Error("Unsupported format");
        }

        const cover = await image
            .rotate()
            .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 84 })
            .toBuffer();

        const thumbnail = await sharp(cover)
            .resize(640, 360, { withoutEnlargement: true })
            .webp({ quality: 78 })
            .toBuffer();

        return { cover, thumbnail, hasCover: true };
    } catch {
        const error = new Error("Ảnh không hợp lệ. Hãy chọn JPG, PNG hoặc WebP tối đa 50 megapixel.");
        error.statusCode = 400;
        throw error;
    }
}


module.exports = { prepareCover };

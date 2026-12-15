const authMiddleware = require("./authMiddleware");

const optionalAuthMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;

    // Không có token: truy cập với tư cách Guest
    if (!authorization) {
        req.user = null;
        return next();
    }

    // Có token: xác thực như bình thường
    return authMiddleware(req, res, next);
};

module.exports = optionalAuthMiddleware;
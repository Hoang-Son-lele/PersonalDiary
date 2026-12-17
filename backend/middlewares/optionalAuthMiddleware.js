const authMiddleware = require("./authMiddleware");

const optionalAuthMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;
    if (!authorization) {
        req.user = null;
        return next();
    }
    return authMiddleware(req, res, next);
};

module.exports = optionalAuthMiddleware;
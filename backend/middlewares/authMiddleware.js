const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/userModel");

const authMiddleware = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        // 1. Kiểm tra Authorization Header
        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access token is required"
            });
        }

        // 2. Lấy token
        const token = authorization.split(" ")[1];

        // 3. Xác thực token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // 4. Kiểm tra ID trong token
        if (
            !decoded.id ||
            !mongoose.isObjectIdOrHexString(decoded.id)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        // 5. Kiểm tra người dùng còn tồn tại
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        // 6. Gán thông tin người dùng vào request
        req.user = {
            id: user._id.toString(),
            username: user.username,
            email: user.email
        };

        // 7. Chuyển sang Controller
        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token has expired"
            });
        }

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        next(error);
    }
};

module.exports = authMiddleware;
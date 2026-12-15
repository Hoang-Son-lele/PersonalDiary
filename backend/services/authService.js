const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
const register = async (data) => {
    const { username, email, password, fullName, avatar } = data;

    // 1. Kiểm tra username đã tồn tại
    const existingUsername = await User.findOne({ username });

    if (existingUsername) {
        const error = new Error("Username already exists");
        error.statusCode = 409;
        throw error;
    }

    // 2. Kiểm tra email đã tồn tại
    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
        const error = new Error("Email already exists");
        error.statusCode = 409;
        throw error;
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Tạo tài khoản
    const user = await User.create({
        username,
        email,
        password: hashedPassword,
        fullName,
        avatar
    });

    // 5. Trả về thông tin người dùng
    return {
        _id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        createdAt: user.createdAt
    };
};


// LOGIN
const login = async (data) => {
    const { email, password } = data;

    // 1. Tìm người dùng theo email
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 2. Kiểm tra password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 3. Tạo JWT Token
    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    // 4. Trả về kết quả
    return {
        token,
        user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            avatar: user.avatar
        }
    };
};


// GET PROFILE
const getProfile = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};


module.exports = {
    register,
    login,
    getProfile
};

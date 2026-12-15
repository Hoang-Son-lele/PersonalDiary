const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");
const createError = require("../utils/createError");

// REGISTER
const register = async (data) => {
    const { username, email, password, fullName, avatar } = data;

    // 1. Kiểm tra username đã tồn tại
    const existingUsername = await User.findOne({ username });

    if (existingUsername) {
        throw createError("Username already exists", 409);
    }

    // 2. Kiểm tra email đã tồn tại
    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
        throw createError("Email already exists", 409);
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
        throw createError("Invalid email or password", 401);
    }

    // 2. Kiểm tra password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw createError("Invalid email or password", 401);
    }

    // 3. Tạo JWT Token
    const token = generateToken(user._id);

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
        throw createError("User not found", 404);
    }

    return user;
};


module.exports = {
    register,
    login,
    getProfile
};

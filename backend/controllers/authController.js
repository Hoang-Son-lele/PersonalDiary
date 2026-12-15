const authService = require("../services/authService");

// REGISTER
const register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);

        return res.status(201).json({
            success: true,
            message: "Register successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// LOGIN
const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body);

        return res.status(200).json({
            success: true,
            message: "Login successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
};

// GET PROFILE
const getProfile = async (req, res, next) => {
    try {
        const user = await authService.getProfile(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Get profile successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getProfile
};
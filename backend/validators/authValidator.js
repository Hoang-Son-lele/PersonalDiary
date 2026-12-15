const validateRegister = (req, res, next) => {
    const {
        username,
        email,
        password,
        confirmPassword,
        fullName,
        avatar
    } = req.body || {};

    const errors = {};

    // Validate username
    if (typeof username !== "string" || !username.trim()) {
        errors.username = "Username is required";
    } else if (username.trim().length < 3 || username.trim().length > 30) {
        errors.username = "Username must be between 3 and 30 characters";
    }

    // Validate email
    if (typeof email !== "string" || !email.trim()) {
        errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Email is invalid";
    }

    // Validate password
    if (typeof password !== "string" || !password.trim()) {
        errors.password = "Password is required";
    } else if (password.length < 8) {
        errors.password = "Password must be at least 8 characters";
    } else if (Buffer.byteLength(password, "utf8") > 72) {
        errors.password = "Password must not exceed 72 bytes";
    }

    // Validate confirmPassword
    if (typeof confirmPassword !== "string" || !confirmPassword) {
        errors.confirmPassword = "Confirm password is required";
    } else if (confirmPassword !== password) {
        errors.confirmPassword = "Passwords do not match";
    }

    // Validate fullName
    if (typeof fullName !== "string" || !fullName.trim()) {
        errors.fullName = "Full name is required";
    } else if (fullName.trim().length < 2 || fullName.trim().length > 100) {
        errors.fullName = "Full name must be between 2 and 100 characters";
    }

    // Validate avatar
    if (avatar !== undefined && typeof avatar !== "string") {
        errors.avatar = "Avatar must be a string";
    }

    // Return all validation errors
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors
        });
    }

    // Normalize data
    req.body.username = username.trim().toLowerCase();
    req.body.email = email.trim().toLowerCase();
    req.body.fullName = fullName.trim();

    next();
};


const validateLogin = (req, res, next) => {
    const { email, password } = req.body || {};

    const errors = {};

    // Validate email
    if (typeof email !== "string" || !email.trim()) {
        errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Email is invalid";
    }

    // Validate password
    if (typeof password !== "string" || !password.trim()) {
        errors.password = "Password is required";
    } else if (Buffer.byteLength(password, "utf8") > 72) {
        errors.password = "Password must not exceed 72 bytes";
    }

    // Return all validation errors
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors
        });
    }

    req.body.email = email.trim().toLowerCase();

    next();
};

module.exports = {
    validateRegister,
    validateLogin
};
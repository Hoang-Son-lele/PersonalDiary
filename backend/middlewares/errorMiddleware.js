const errorMiddleware = (error, req, res, next) => {

    // 1. MongoDB Duplicate Key Error
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];

        return res.status(409).json({
            success: false,
            message: field
                ? `${field} already exists`
                : "Duplicate data"
        });
    }

    // 2. Mongoose Validation Error
    if (error.name === "ValidationError") {
        const errors = {};

        Object.keys(error.errors).forEach((field) => {
            errors[field] = error.errors[field].message;
        });

        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    // 3. Mongoose Cast Error
    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: `Invalid ${error.path}`
        });
    }

    // 4. Invalid JSON
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON body"
        });
    }

    // 5. Business Logic Error
    const statusCode = error.statusCode || 500;

    if (statusCode >= 400 && statusCode < 500) {
        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }

    // 6. Internal Server Error
    console.error(error);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

module.exports = errorMiddleware;
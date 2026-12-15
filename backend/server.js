require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const routes = require("./routes");
const errorMiddleware = require("./middlewares/errorMiddleware");

const User = require("./models/userModel");
const Diary = require("./models/diaryModel");
const Comment = require("./models/commentModel");

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Main Router
app.use("/api", routes);

// Not Found
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Error Middleware
app.use(errorMiddleware);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is required");
        }

        await connectDB();

        await User.init();
        await Diary.init();
        await Comment.init();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
};

startServer();
const express = require('express');
const app = express();
const dotenv = require('dotenv');
dotenv.config();
const authRoutes = require("./routes/auth");
const accountRoutes = require("./routes/user");
const instructorRoutes = require("./routes/instructor");
const cookieParser = require('cookie-parser');
const { connectDB } = require("./utils/connectDB");
const port = process.env.PORT || 5000;
const cors = require('cors');

// This MUST come before your routes
app.use(cors({
    origin: 'http://localhost:3000', // Your Vite frontend URL
    credentials: true                // Allows cookies to pass through
}));
connectDB();

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/account", accountRoutes);
app.use("/instructor", instructorRoutes);
app.use('/uploads', express.static('uploads'));

app.listen(port, () => {
    console.log("App is listening on port: ", port);
});
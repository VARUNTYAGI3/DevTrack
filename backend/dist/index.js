"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
// Import Routes
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const problemRoutes_1 = __importDefault(require("./routes/problemRoutes"));
const revisionRoutes_1 = __importDefault(require("./routes/revisionRoutes"));
const aiRoutes_1 = __importDefault(require("./routes/aiRoutes"));
const profileRoutes_1 = __importDefault(require("./routes/profileRoutes"));
// Load Env variables
dotenv_1.default.config();
// Connect to Database
(0, db_1.connectDB)();
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)({
    origin: '*', // Allow all origins in local dev
    credentials: true
}));
app.use(express_1.default.json());
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/problems', problemRoutes_1.default);
app.use('/api/revisions', revisionRoutes_1.default);
app.use('/api/ai', aiRoutes_1.default);
app.use('/api/profile', profileRoutes_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'DevTrack Backend API is running' });
});
// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'An unexpected server error occurred' });
});
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
// Handle graceful shutdown
const gracefulShutdown = async () => {
    console.log('Shutting down server gracefully...');
    server.close(async () => {
        await (0, db_1.disconnectDB)();
        process.exit(0);
    });
};
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

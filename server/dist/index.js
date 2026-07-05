"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables before routing
dotenv_1.default.config();
const showrooms_routes_1 = require("./routes/showrooms.routes");
const doors_routes_1 = require("./routes/doors.routes");
const config_routes_1 = require("./routes/config.routes");
const visualizer_routes_1 = require("./routes/visualizer.routes");
const error_middleware_1 = require("./middleware/error.middleware");
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
// Enable CORS with client URL from env
app.use((0, cors_1.default)({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
// Express json limits to support large base64 image strings
app.use(express_1.default.json({ limit: '20mb' }));
app.use(express_1.default.urlencoded({ limit: '20mb', extended: true }));
// Routing API
app.use('/api/showrooms', showrooms_routes_1.showroomsRouter);
app.use('/api/doors', doors_routes_1.doorsRouter);
app.use('/api/config', config_routes_1.configRouter);
app.use('/api/visualizer', visualizer_routes_1.visualizerRouter);
// Error Handling
app.use(error_middleware_1.errorMiddleware);
app.listen(port, () => {
    console.log(`Maison Élite Server is running on port ${port}`);
});

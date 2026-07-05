"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configRouter = void 0;
const express_1 = require("express");
const config_controller_1 = require("../controllers/config.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const upload_middleware_1 = require("../middleware/upload.middleware");
exports.configRouter = (0, express_1.Router)();
exports.configRouter.get('/', config_controller_1.get);
// Admin-only endpoints
exports.configRouter.put('/', auth_middleware_1.authMiddleware, upload_middleware_1.upload.single('logo'), config_controller_1.update);

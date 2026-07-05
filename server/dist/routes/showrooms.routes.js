"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.showroomsRouter = void 0;
const express_1 = require("express");
const showrooms_controller_1 = require("../controllers/showrooms.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const upload_middleware_1 = require("../middleware/upload.middleware");
exports.showroomsRouter = (0, express_1.Router)();
exports.showroomsRouter.get('/', showrooms_controller_1.list);
exports.showroomsRouter.get('/:id', showrooms_controller_1.getById);
// Admin-only endpoints
exports.showroomsRouter.post('/', auth_middleware_1.authMiddleware, upload_middleware_1.upload.single('image'), showrooms_controller_1.create);
exports.showroomsRouter.put('/:id', auth_middleware_1.authMiddleware, upload_middleware_1.upload.single('image'), showrooms_controller_1.update);
exports.showroomsRouter.delete('/:id', auth_middleware_1.authMiddleware, showrooms_controller_1.remove);

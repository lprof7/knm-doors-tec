"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.doorsRouter = void 0;
const express_1 = require("express");
const doors_controller_1 = require("../controllers/doors.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const upload_middleware_1 = require("../middleware/upload.middleware");
exports.doorsRouter = (0, express_1.Router)();
exports.doorsRouter.get('/', doors_controller_1.list);
exports.doorsRouter.get('/:id', doors_controller_1.getById);
// Admin-only endpoints
exports.doorsRouter.post('/', auth_middleware_1.authMiddleware, upload_middleware_1.upload.single('image'), doors_controller_1.create);
exports.doorsRouter.put('/:id', auth_middleware_1.authMiddleware, upload_middleware_1.upload.single('image'), doors_controller_1.update);
exports.doorsRouter.delete('/:id', auth_middleware_1.authMiddleware, doors_controller_1.remove);

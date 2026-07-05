"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.visualizerRouter = void 0;
const express_1 = require("express");
const visualizer_controller_1 = require("../controllers/visualizer.controller");
exports.visualizerRouter = (0, express_1.Router)();
// Public composition endpoint
exports.visualizerRouter.post('/compose', visualizer_controller_1.compose);

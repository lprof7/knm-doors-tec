"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.get = get;
exports.update = update;
const firebase_service_1 = require("../services/firebase.service");
async function get(req, res, next) {
    try {
        const config = await firebase_service_1.db.getDoc('brand', 'brand');
        res.json(config);
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const { companyName, primaryColor, accentColor, surfaceColor, contactPhone, contactEmail, contactAddress } = req.body;
        const updates = {
            companyName,
            primaryColor,
            accentColor,
            surfaceColor,
            contactPhone,
            contactEmail,
            contactAddress,
        };
        if (req.file) {
            updates.logoUrl = await (0, firebase_service_1.uploadImage)(req.file, 'brand');
        }
        await firebase_service_1.db.updateDoc('brand', 'brand', updates);
        res.json({ success: true, ...updates });
    }
    catch (error) {
        next(error);
    }
}

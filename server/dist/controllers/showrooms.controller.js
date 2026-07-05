"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.list = list;
exports.getById = getById;
exports.create = create;
exports.update = update;
exports.remove = remove;
const firebase_service_1 = require("../services/firebase.service");
async function list(req, res, next) {
    try {
        const showrooms = await firebase_service_1.db.getCollection('showrooms');
        res.json(showrooms);
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const { id } = req.params;
        const showroom = await firebase_service_1.db.getDoc('showrooms', id);
        if (!showroom)
            return res.status(404).json({ error: 'Showroom not found' });
        res.json(showroom);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const { name, region, address, phone } = req.body;
        let imageUrl = '';
        if (req.file) {
            imageUrl = await (0, firebase_service_1.uploadImage)(req.file, 'showrooms');
        }
        const id = await firebase_service_1.db.addDoc('showrooms', {
            name,
            region,
            address,
            phone,
            imageUrl,
        });
        res.status(201).json({ id, name, region, address, phone, imageUrl });
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const { id } = req.params;
        const { name, region, address, phone } = req.body;
        const updates = { name, region, address, phone };
        if (req.file) {
            updates.imageUrl = await (0, firebase_service_1.uploadImage)(req.file, 'showrooms');
        }
        await firebase_service_1.db.updateDoc('showrooms', id, updates);
        res.json({ id, ...updates });
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const { id } = req.params;
        await firebase_service_1.db.deleteDoc('showrooms', id);
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
}

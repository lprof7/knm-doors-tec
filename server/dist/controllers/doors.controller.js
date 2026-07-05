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
        const { showroomId, featured } = req.query;
        let doors = await firebase_service_1.db.getCollection('doors');
        if (showroomId) {
            doors = doors.filter((door) => door.showroomId === showroomId);
        }
        if (featured === 'true') {
            doors = doors.filter((door) => door.featured === true);
        }
        res.json(doors);
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const { id } = req.params;
        const door = await firebase_service_1.db.getDoc('doors', id);
        if (!door)
            return res.status(404).json({ error: 'Door not found' });
        res.json(door);
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const { name, description, showroomId, tags, featured, material, hardware } = req.body;
        let imageUrl = '';
        if (req.file) {
            imageUrl = await (0, firebase_service_1.uploadImage)(req.file, 'doors');
        }
        const tagList = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags;
        const id = await firebase_service_1.db.addDoc('doors', {
            name,
            description,
            showroomId,
            imageUrl,
            tags: tagList || [],
            featured: featured === 'true' || featured === true,
            material,
            hardware,
        });
        res.status(201).json({ id, name, description, showroomId, imageUrl, tags: tagList, featured, material, hardware });
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const { id } = req.params;
        const { name, description, showroomId, tags, featured, material, hardware } = req.body;
        const updates = { name, description, showroomId, material, hardware };
        if (tags) {
            updates.tags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags;
        }
        if (featured !== undefined) {
            updates.featured = featured === 'true' || featured === true;
        }
        if (req.file) {
            updates.imageUrl = await (0, firebase_service_1.uploadImage)(req.file, 'doors');
        }
        await firebase_service_1.db.updateDoc('doors', id, updates);
        res.json({ id, ...updates });
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const { id } = req.params;
        await firebase_service_1.db.deleteDoc('doors', id);
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
}

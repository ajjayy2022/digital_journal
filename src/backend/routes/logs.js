const express = require('express');
const router = express.Router();
const { Log, Project, User, Assignment } = require('../models');
const { authenticateToken } = require('../middleware/auth');

// Get all logs
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { project_id, user_id, type, mood, date_from, date_to, tags } = req.query;
        const whereClause = {};
        
        // Filter by user's accessible projects
        const userProjects = await Project.findAll({
            where: { userId: req.user.id }
        });
        const projectIds = userProjects.map(p => p.id);
        
        // Build where clause based on query parameters
        if (project_id) {
            whereClause.projectId = project_id;
        } else if (req.user.role !== 'admin') {
            whereClause.projectId = projectIds;
        }
        
        if (user_id) {
            whereClause.userId = user_id;
        } else if (req.user.role === 'student') {
            whereClause.userId = req.user.id;
        }
        
        if (type) {
            whereClause.type = type;
        }
        
        if (mood) {
            whereClause.mood = mood;
        }
        
        if (date_from || date_to) {
            whereClause.date = {};
            if (date_from) whereClause.date.$gte = new Date(date_from);
            if (date_to) whereClause.date.$lte = new Date(date_to);
        }
        
        if (tags) {
            whereClause.tags = { $overlap: tags.split(',') };
        }
        
        const logs = await Log.findAll({
            where: whereClause,
            include: [
                { model: Project, attributes: ['id', 'title', 'color'] },
                { model: User, attributes: ['id', 'username', 'firstName', 'lastName', 'avatar'] },
                { model: Assignment, attributes: ['id', 'title', 'dueDate'] }
            ],
            order: [['date', 'DESC'], ['createdAt', 'DESC']]
        });
        
        res.json({
            success: true,
            data: logs
        });
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ success: false, message: 'Error fetching logs' });
    }
});

// Get single log
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const log = await Log.findByPk(req.params.id, {
            include: [
                { model: Project, attributes: ['id', 'title', 'color'] },
                { model: User, attributes: ['id', 'username', 'firstName', 'lastName', 'avatar'] },
                { model: Assignment, attributes: ['id', 'title', 'dueDate'] }
            ]
        });
        
        if (!log) {
            return res.status(404).json({ success: false, message: 'Log not found' });
        }
        
        // Check if user has access to this log
        const userProjects = await Project.findAll({
            where: { userId: req.user.id }
        });
        const projectIds = userProjects.map(p => p.id);
        
        const hasAccess = req.user.role === 'admin' || 
                         log.userId === req.user.id ||
                         projectIds.includes(log.projectId);
        
        if (!hasAccess) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        res.json({ success: true, data: log });
    } catch (error) {
        console.error('Error fetching log:', error);
        res.status(500).json({ success: false, message: 'Error fetching log' });
    }
});

// Create new log
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { title, content, projectId, assignmentId, type, mood, hoursSpent, tags, attachments, isPublic } = req.body;
        
        // Verify project access
        if (projectId) {
            const project = await Project.findByPk(projectId);
            if (!project) {
                return res.status(404).json({ success: false, message: 'Project not found' });
            }
            
            const userProjects = await Project.findAll({
                where: { userId: req.user.id }
            });
            const projectIds = userProjects.map(p => p.id);
            
            if (req.user.role !== 'admin' && !projectIds.includes(parseInt(projectId))) {
                return res.status(403).json({ success: false, message: 'Access denied to this project' });
            }
        }
        
        // Verify assignment access if provided
        if (assignmentId) {
            const assignment = await Assignment.findByPk(assignmentId);
            if (!assignment) {
                return res.status(404).json({ success: false, message: 'Assignment not found' });
            }
        }
        
        const wordCount = content ? content.split(/\s+/).length : 0;
        
        const newLog = await Log.create({
            title,
            content,
            type: type || 'progress',
            mood: mood || 'neutral',
            hoursSpent: hoursSpent || 0,
            date: new Date(),
            tags: tags || [],
            attachments: attachments || [],
            isPublic: isPublic || false,
            wordCount,
            projectId,
            assignmentId,
            userId: req.user.id
        });
        
        const logWithDetails = await Log.findByPk(newLog.id, {
            include: [
                { model: Project, attributes: ['id', 'title', 'color'] },
                { model: User, attributes: ['id', 'username', 'firstName', 'lastName', 'avatar'] },
                { model: Assignment, attributes: ['id', 'title', 'dueDate'] }
            ]
        });
        
        res.status(201).json({
            success: true,
            message: 'Log created successfully',
            data: logWithDetails
        });
    } catch (error) {
        console.error('Error creating log:', error);
        res.status(500).json({ success: false, message: 'Error creating log' });
    }
});

// Update log
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const log = await Log.findByPk(req.params.id);
        
        if (!log) {
            return res.status(404).json({ success: false, message: 'Log not found' });
        }
        
        // Check ownership
        if (log.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        const { title, content, type, mood, hoursSpent, tags, attachments, isPublic } = req.body;
        
        const wordCount = content ? content.split(/\s+/).length : 0;
        
        await log.update({
            title,
            content,
            type,
            mood,
            hoursSpent,
            tags,
            attachments,
            isPublic,
            wordCount
        });
        
        const updatedLog = await Log.findByPk(log.id, {
            include: [
                { model: Project, attributes: ['id', 'title', 'color'] },
                { model: User, attributes: ['id', 'username', 'firstName', 'lastName', 'avatar'] },
                { model: Assignment, attributes: ['id', 'title', 'dueDate'] }
            ]
        });
        
        res.json({
            success: true,
            message: 'Log updated successfully',
            data: updatedLog
        });
    } catch (error) {
        console.error('Error updating log:', error);
        res.status(500).json({ success: false, message: 'Error updating log' });
    }
});

// Delete log
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const log = await Log.findByPk(req.params.id);
        
        if (!log) {
            return res.status(404).json({ success: false, message: 'Log not found' });
        }
        
        // Check ownership
        if (log.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        await log.destroy();
        res.json({ success: true, message: 'Log deleted successfully' });
    } catch (error) {
        console.error('Error deleting log:', error);
        res.status(500).json({ success: false, message: 'Error deleting log' });
    }
});

// Get logs statistics
router.get('/stats/summary', authenticateToken, async (req, res) => {
    try {
        const { project_id, date_from, date_to } = req.query;
        const whereClause = {};
        
        if (project_id) {
            whereClause.projectId = project_id;
        }
        
        if (date_from || date_to) {
            whereClause.date = {};
            if (date_from) whereClause.date.$gte = new Date(date_from);
            if (date_to) whereClause.date.$lte = new Date(date_to);
        }
        
        // Filter by user's accessible projects
        const userProjects = await Project.findAll({
            where: { userId: req.user.id }
        });
        const projectIds = userProjects.map(p => p.id);
        
        if (req.user.role !== 'admin') {
            whereClause.projectId = projectIds;
        }
        
        const stats = await Log.findAll({
            where: whereClause,
            attributes: [
                'type',
                'mood',
                [sequelize.fn('SUM', sequelize.col('hoursSpent')), 'totalHours'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'logCount'],
                [sequelize.fn('AVG', sequelize.col('mood')), 'avgMood']
            ],
            group: ['type', 'mood'],
            raw: true
        });
        
        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Error fetching log statistics:', error);
        res.status(500).json({ success: false, message: 'Error fetching log statistics' });
    }
});

module.exports = router;
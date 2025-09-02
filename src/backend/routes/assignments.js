const express = require('express');
const router = express.Router();
const { Assignment, Project, User } = require('../models');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Get all assignments
router.get('/', authenticateToken, async (req, res) => {
    try {
        const { status, project_id } = req.query;
        const whereClause = {};
        
        if (status) {
            whereClause.status = status;
        }
        
        if (project_id) {
            whereClause.projectId = project_id;
        }
        
        // Filter by user's projects or assigned assignments
        const userProjects = await Project.findAll({
            where: { userId: req.user.id }
        });
        
        const projectIds = userProjects.map(p => p.id);
        whereClause[req.user.role === 'student' ? 'assignedTo' : 'projectId'] = 
            req.user.role === 'student' ? req.user.id : projectIds;
        
        const assignments = await Assignment.findAll({
            where: whereClause,
            include: [
                { model: Project, attributes: ['id', 'title'] },
                { model: User, as: 'assignedToUser', attributes: ['id', 'username', 'firstName', 'lastName'] },
                { model: User, as: 'createdByUser', attributes: ['id', 'username', 'firstName', 'lastName'] }
            ],
            order: [['dueDate', 'ASC']]
        });
        
        res.json({
            success: true,
            data: assignments
        });
    } catch (error) {
        console.error('Error fetching assignments:', error);
        res.status(500).json({ success: false, message: 'Error fetching assignments' });
    }
});

// Get single assignment
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id, {
            include: [
                { model: Project, attributes: ['id', 'title', 'userId'] },
                { model: User, as: 'assignedToUser', attributes: ['id', 'username', 'firstName', 'lastName'] },
                { model: User, as: 'createdByUser', attributes: ['id', 'username', 'firstName', 'lastName'] }
            ]
        });
        
        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }
        
        // Check if user has access to this assignment
        const hasAccess = req.user.role === 'admin' || 
                         assignment.Project.userId === req.user.id ||
                         assignment.assignedTo === req.user.id;
        
        if (!hasAccess) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        res.json({ success: true, data: assignment });
    } catch (error) {
        console.error('Error fetching assignment:', error);
        res.status(500).json({ success: false, message: 'Error fetching assignment' });
    }
});

// Create new assignment
router.post('/', authenticateToken, authorizeRole(['teacher', 'admin']), async (req, res) => {
    try {
        const { title, description, dueDate, projectId, assignedTo, type, priority, estimatedHours, points } = req.body;
        
        // Verify project belongs to the user
        const project = await Project.findByPk(projectId);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }
        
        if (project.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        const newAssignment = await Assignment.create({
            title,
            description,
            dueDate,
            type: type || 'task',
            priority: priority || 'medium',
            estimatedHours: estimatedHours || 0,
            points: points || 0,
            status: 'pending',
            projectId,
            assignedTo,
            createdBy: req.user.id
        });
        
        const assignmentWithDetails = await Assignment.findByPk(newAssignment.id, {
            include: [
                { model: Project, attributes: ['id', 'title'] },
                { model: User, as: 'assignedToUser', attributes: ['id', 'username', 'firstName', 'lastName'] },
                { model: User, as: 'createdByUser', attributes: ['id', 'username', 'firstName', 'lastName'] }
            ]
        });
        
        res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            data: assignmentWithDetails
        });
    } catch (error) {
        console.error('Error creating assignment:', error);
        res.status(500).json({ success: false, message: 'Error creating assignment' });
    }
});

// Update assignment
router.put('/:id', authenticateToken, authorizeRole(['teacher', 'admin']), async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id, {
            include: [{ model: Project, attributes: ['userId'] }]
        });
        
        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }
        
        if (assignment.Project.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        const { title, description, dueDate, status, priority, estimatedHours, actualHours, points, grade, feedback } = req.body;
        
        await assignment.update({
            title,
            description,
            dueDate,
            status,
            priority,
            estimatedHours,
            actualHours,
            points,
            grade,
            feedback,
            isGraded: grade !== undefined && grade !== null
        });
        
        const updatedAssignment = await Assignment.findByPk(assignment.id, {
            include: [
                { model: Project, attributes: ['id', 'title'] },
                { model: User, as: 'assignedToUser', attributes: ['id', 'username', 'firstName', 'lastName'] },
                { model: User, as: 'createdByUser', attributes: ['id', 'username', 'firstName', 'lastName'] }
            ]
        });
        
        res.json({
            success: true,
            message: 'Assignment updated successfully',
            data: updatedAssignment
        });
    } catch (error) {
        console.error('Error updating assignment:', error);
        res.status(500).json({ success: false, message: 'Error updating assignment' });
    }
});

// Delete assignment
router.delete('/:id', authenticateToken, authorizeRole(['teacher', 'admin']), async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id, {
            include: [{ model: Project, attributes: ['userId'] }]
        });
        
        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }
        
        if (assignment.Project.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        await assignment.destroy();
        res.json({ success: true, message: 'Assignment deleted successfully' });
    } catch (error) {
        console.error('Error deleting assignment:', error);
        res.status(500).json({ success: false, message: 'Error deleting assignment' });
    }
});

// Student submits assignment
router.post('/:id/submit', authenticateToken, authorizeRole(['student']), async (req, res) => {
    try {
        const assignment = await Assignment.findByPk(req.params.id);
        
        if (!assignment) {
            return res.status(404).json({ success: false, message: 'Assignment not found' });
        }
        
        if (assignment.assignedTo !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        if (assignment.status === 'completed') {
            return res.status(400).json({ success: false, message: 'Assignment already submitted' });
        }
        
        await assignment.update({
            status: 'completed',
            completedDate: new Date()
        });
        
        res.json({
            success: true,
            message: 'Assignment submitted successfully'
        });
    } catch (error) {
        console.error('Error submitting assignment:', error);
        res.status(500).json({ success: false, message: 'Error submitting assignment' });
    }
});

module.exports = router;
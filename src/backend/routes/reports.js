const express = require('express');
const router = express.Router();

// Mock reports data
const reports = [
    {
        id: 1,
        title: 'Project Progress Report',
        type: 'progress',
        project_id: 1,
        generated_by: 1,
        content: {
            summary: 'Project is 75% complete',
            completed_tasks: 15,
            total_tasks: 20,
            team_members: 3,
            logs_count: 28
        },
        created_at: '2024-01-20T10:00:00Z'
    }
];

// Get all reports
router.get('/', (req, res) => {
    const { project_id, type } = req.query;
    let filteredReports = reports;
    
    if (project_id) {
        filteredReports = filteredReports.filter(r => r.project_id === parseInt(project_id));
    }
    
    if (type) {
        filteredReports = filteredReports.filter(r => r.type === type);
    }
    
    res.json({
        success: true,
        data: filteredReports
    });
});

// Generate new report
router.post('/generate', (req, res) => {
    const { project_id, type } = req.body;
    
    // Mock report generation
    const newReport = {
        id: reports.length + 1,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
        type,
        project_id,
        generated_by: 1, // Mock user ID
        content: {
            summary: `Generated ${type} report for project ${project_id}`,
            generated_at: new Date().toISOString()
        },
        created_at: new Date().toISOString()
    };
    
    reports.push(newReport);
    
    res.status(201).json({
        success: true,
        message: 'Report generated successfully',
        data: newReport
    });
});

// Download report
router.get('/:id/download', (req, res) => {
    const report = reports.find(r => r.id === parseInt(req.params.id));
    if (!report) {
        return res.status(404).json({
            success: false,
            message: 'Report not found'
        });
    }
    
    // Mock PDF generation
    const filename = `report-${report.id}.pdf`;
    
    res.json({
        success: true,
        message: 'Report ready for download',
        data: {
            filename,
            download_url: `/api/reports/${report.id}/download`
        }
    });
});

module.exports = router;
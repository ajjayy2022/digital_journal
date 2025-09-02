const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Assignment = sequelize.define('Assignment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [3, 200]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM('task', 'milestone', 'deliverable', 'quiz', 'exam', 'project'),
      defaultValue: 'task'
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'overdue', 'cancelled'),
      defaultValue: 'pending'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium'
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    completedDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    estimatedHours: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00
    },
    actualHours: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00
    },
    points: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: true
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    attachments: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    isGraded: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  });

  Assignment.associate = (models) => {
    Assignment.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Assignment.belongsTo(models.User, { foreignKey: 'assignedTo', as: 'assignee' });
    Assignment.belongsTo(models.Project, { foreignKey: 'projectId', as: 'project' });
    Assignment.hasMany(models.Log, { foreignKey: 'assignmentId', as: 'logs' });
  };

  return Assignment;
};
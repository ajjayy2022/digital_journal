const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Project = sequelize.define('Project', {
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
    status: {
      type: DataTypes.ENUM('planning', 'in_progress', 'completed', 'on_hold', 'cancelled'),
      defaultValue: 'planning'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium'
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    budget: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00
    },
    color: {
      type: DataTypes.STRING,
      defaultValue: '#2563eb'
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    attachments: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    isArchived: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  });

  Project.associate = (models) => {
    Project.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Project.belongsToMany(models.User, { 
      through: 'ProjectMembers', 
      as: 'members',
      foreignKey: 'projectId'
    });
    Project.hasMany(models.Assignment, { foreignKey: 'projectId', as: 'assignments' });
    Project.hasMany(models.Log, { foreignKey: 'projectId', as: 'logs' });
    Project.hasMany(models.Report, { foreignKey: 'projectId', as: 'reports' });
  };

  return Project;
};
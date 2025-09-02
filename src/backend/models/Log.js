const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Log = sequelize.define('Log', {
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('progress', 'milestone', 'issue', 'achievement', 'meeting', 'note'),
      defaultValue: 'progress'
    },
    mood: {
      type: DataTypes.ENUM('happy', 'neutral', 'frustrated', 'excited', 'tired', 'motivated'),
      defaultValue: 'neutral'
    },
    hoursSpent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00
    },
    date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    attachments: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    wordCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  });

  Log.associate = (models) => {
    Log.belongsTo(models.User, { foreignKey: 'userId', as: 'author' });
    Log.belongsTo(models.Project, { foreignKey: 'projectId', as: 'project' });
    Log.belongsTo(models.Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
  };

  return Log;
};
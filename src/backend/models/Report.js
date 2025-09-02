const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Report = sequelize.define('Report', {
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
    type: {
      type: DataTypes.ENUM('progress', 'summary', 'performance', 'attendance', 'custom'),
      defaultValue: 'progress'
    },
    period: {
      type: DataTypes.JSON,
      allowNull: false
    },
    data: {
      type: DataTypes.JSON,
      allowNull: false
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    insights: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    fileName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    fileSize: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    isGenerated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    generatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  });

  Report.associate = (models) => {
    Report.belongsTo(models.User, { foreignKey: 'userId', as: 'author' });
    Report.belongsTo(models.Project, { foreignKey: 'projectId', as: 'project' });
  };

  return Report;
};
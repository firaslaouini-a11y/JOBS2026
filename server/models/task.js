module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define('Task', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'cancelled'),
      defaultValue: 'pending'
    },
    assignedToId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'locations',
        key: 'id'
      }
    },
    preparationTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 30,
      comment: 'Temps de préparation en minutes avant la tâche'
    },
    preparationDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Description de ce qu\'il faut préparer'
    },
    transitionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'transitions',
        key: 'id'
      },
      comment: 'Transition qui aura lieu avant cette tâche'
    },
    programId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'programs',
        key: 'id'
      },
      comment: 'Partie du programme à laquelle cette tâche est associée'
    }
  }, {
    tableName: 'tasks',
    timestamps: true
  });

  return Task;
};

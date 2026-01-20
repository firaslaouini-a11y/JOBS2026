const { Sequelize } = require('sequelize');
const path = require('path');

// Database configuration
// In production, prefer an external database provided via DATABASE_URL.
// Fallback to local SQLite for development.
let sequelize;

if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: false,
    // Optional SSL support for managed Postgres providers
    dialectOptions: process.env.DB_SSL === 'true'
      ? {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      }
      : {}
  });
} else {
  // Always use the same SQLite file at the project root,
  // regardless of the current working directory.
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../database.sqlite'),
    logging: false
  });
}

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.User = require('./user')(sequelize, Sequelize);
db.Location = require('./location')(sequelize, Sequelize);
db.Task = require('./task')(sequelize, Sequelize);
db.Transition = require('./transition')(sequelize, Sequelize);
db.Program = require('./program')(sequelize, Sequelize);

// Define associations
db.Task.belongsTo(db.User, { foreignKey: 'assignedToId', as: 'assignedTo' });
db.Task.belongsTo(db.Location, { foreignKey: 'locationId', as: 'location' });
db.Task.belongsTo(db.Transition, { foreignKey: 'transitionId', as: 'transition' });
db.Task.belongsTo(db.Program, { foreignKey: 'programId', as: 'program' });
db.User.hasMany(db.Task, { foreignKey: 'assignedToId', as: 'tasks' });
db.Location.hasMany(db.Task, { foreignKey: 'locationId', as: 'tasks' });
db.Program.hasMany(db.Task, { foreignKey: 'programId', as: 'tasks' });
db.Program.belongsTo(db.Location, { foreignKey: 'locationId', as: 'location' });
db.Location.hasMany(db.Program, { foreignKey: 'locationId', as: 'programs' });

// Transition associations
db.Transition.belongsTo(db.User, { foreignKey: 'assignedToId', as: 'assignedUser' });
db.Transition.belongsTo(db.Location, { foreignKey: 'locationId', as: 'location' });
db.Transition.belongsTo(db.Task, { foreignKey: 'relatedTaskId', as: 'relatedTask' });
db.Transition.hasMany(db.Task, { foreignKey: 'transitionId', as: 'tasks' });
db.User.hasMany(db.Transition, { foreignKey: 'assignedToId', as: 'transitions' });
db.Location.hasMany(db.Transition, { foreignKey: 'locationId', as: 'transitions' });
db.Task.hasMany(db.Transition, { foreignKey: 'relatedTaskId', as: 'transitions' });

module.exports = db;

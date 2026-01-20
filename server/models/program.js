module.exports = (sequelize, DataTypes) => {
  const Program = sequelize.define('Program', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Nom de la partie du programme (ex: Cérémonie d\'ouverture)'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Description de cette partie du programme'
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: 'Date de cette partie'
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
      comment: 'Heure de début'
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: false,
      comment: 'Heure de fin'
    },
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'locations',
        key: 'id'
      },
      comment: 'Emplacement de cette partie'
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Ordre d\'affichage dans le programme'
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '#7D1F29',
      comment: 'Couleur pour l\'affichage'
    }
  }, {
    tableName: 'programs',
    timestamps: true
  });

  return Program;
};

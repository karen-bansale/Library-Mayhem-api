const { Op } = require('sequelize');

module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'User',
    {
      user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      username: { type: DataTypes.STRING(50), allowNull: true, unique: true },
      full_name: { type: DataTypes.STRING(100), allowNull: false },
      email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
      role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'PLAYER' },
      password_hash: { type: DataTypes.STRING(60), allowNull: true }
    },
    {
      tableName: 'users',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
      defaultScope: { attributes: { exclude: ['password_hash'] }, where: { username: { [Op.ne]: null } } },
      scopes: { withPassword: { attributes: { include: ['password_hash'] } } }
    }
  );
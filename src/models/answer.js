module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Answer',
    {
      answer_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      player_id: { type: DataTypes.INTEGER, allowNull: false },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      submitted_choice_id: { type: DataTypes.INTEGER, allowNull: true },
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      response_time_sec: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
      stars_earned: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      answered_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'answers', timestamps: false }
  );

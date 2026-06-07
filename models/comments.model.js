export default (sequelize, DataTypes) =>
  sequelize.define(
    "comment",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      text: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      
      flagCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
      }
    },
    {
      timestamps: true,
    }
  );
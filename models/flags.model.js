export default (sequelize, DataTypes) =>
  sequelize.define("comment_flag", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    
    commentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });
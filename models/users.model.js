export default (sequelize, DataTypes) =>
  sequelize.define(
    "user",
    {
      userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
          isEsmadEmail(value) {
            if(!value.toLowerCase().endsWith("@esmad.ipp.pt")) {
              throw new Error(
                "Only emails with organizational address are accepted."
              )
            }
          }
        },
      },

      role: {
        type: DataTypes.STRING,
        defaultValue: null,
        allowNull: true,
        validate: {
          isIn: [["student", "staff", "admin"]],
        },
      },

      status: {
        type: DataTypes.STRING,
        defaultValue: "pending",
        allowNull: false,
        validate: {
          isIn: [["pending", "active", "suspended"]]
        }
      },

      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },

    {
      timestamps: true,
    }
  );
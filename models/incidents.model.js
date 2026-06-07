export default (sequelize, DataTypes) =>
  sequelize.define(
    "incident",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      category: {
        type: DataTypes.STRING,
        allowNull: true,
        set(value) {
          this.setDataValue("category", value?.trim().toLowerCase());
        },
        validate: {
          isIn: [
            [
              "litter",
              "lighting",
              "noise",
              "plumbing",
              "accessibility",
              "safety",
              "furniture",
              "appliance",
            ],
          ],
        },
      },

      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "under_review",
        validate: {
          isIn: [["under_review", "being_resolved", "resolved", "rejected"]],
        },
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      staffDescription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      building: {
        type: DataTypes.TEXT,
        allowNull: true,
        set(value) {
          this.setDataValue("building", value?.trim().toUpperCase());
        },
        validate: {
          isIn: [["A", "B", "C", "D", "E"]],
        },
      },

      floor: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isIn: [[1, 2, 3, 4]],
        },
      },

      outside: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          isIn: [["yes", "no"]],
        },
      },

      lat: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0.0,
        validate: {
          isFloat: true,
          min: -90,
          max: 90,
        },
      },

      long: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0.0,
        validate: {
          isFloat: true,
          min: -180,
          max: 180,
        },
      },

      priority: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: "low",
        set(value) {
          this.setDataValue("priority", value?.trim().toLowerCase());
        },
        validate: {
          isIn: [["low", "medium", "high", "urgent"]],
        },
      },

      expectedResolution: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        validate: {
          isDate: true,
          isLaterThanToday(value) {
            if (!value) return;
            const today = new Date().toISOString().slice(0, 10);

            if (value < today) {
              throw new Error("Must be today or later");
            }
          },
        },
      },

      actualResolution: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        validate: {
          isDate: true,
          isLaterThanToday(value) {
            if (!value) return;
            const today = new Date().toISOString().slice(0, 10);
            if (value < today) {
              throw new Error("Must be today or later");
            }
          },
        },
      },
    },
    {
      timestamps: true,
    },
  );

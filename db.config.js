import dotenv from "dotenv";
dotenv.config();

import { Sequelize } from 'sequelize';

const sequelize = new Sequelize (
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: process.env.DB_DIALECT,
    }
)

try {
    await sequelize.authenticate();
    console.log("Connection has been established");
} catch (error) {
    console.error("Unable to connect to database", error);
    process.exit(1);
}

import Incident from '../API/models/incidents.model.js';
import Comment from "../API/models/comments.model.js";
import User from '../API/models/users.model.js';
import CommentFlag from '../API/models/flags.model.js';

const IncidentModel = Incident(sequelize, Sequelize.DataTypes);
const CommentModel = Comment(sequelize, Sequelize.DataTypes);
const UserModel = User(sequelize, Sequelize.DataTypes);
const CommentFlagModel = CommentFlag(sequelize, Sequelize.DataTypes);

UserModel.hasMany(IncidentModel, {
    foreignKey: "userId",
    onDelete: "CASCADE",
})

UserModel.hasMany(CommentModel, {
    foreignKey: "userId",
    onDelete: "CASCADE",
})

IncidentModel.belongsTo(UserModel, {
    foreignKey: "userId",
})

IncidentModel.hasMany(CommentModel, {
    foreignKey: "incidentId",
    onDelete: "CASCADE",
});

CommentModel.belongsTo(IncidentModel, {
    foreignKey: "incidentId",
});

CommentModel.belongsTo(UserModel, {
    foreignKey: "userId",
});

UserModel.belongsToMany(CommentModel, {
  through: CommentFlagModel,
  foreignKey: "userId",
});

CommentModel.belongsToMany(UserModel, {
  through: CommentFlagModel,
  foreignKey: "commentId",
});

await sequelize.sync();


export { sequelize, IncidentModel, CommentModel, UserModel, CommentFlagModel };

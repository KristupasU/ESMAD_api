import { IncidentModel, CommentModel, UserModel, CommentFlagModel } from "../db.config.js";
import { Op } from "sequelize";

const getIncidentList = async (req, res) => {
  try {
    const { role } = req.user;
    const { user, status, category, outside, priority, building, floor } = req.query;

    let where = {};

    if (role === "student") {
      where.status = {
        [Op.in]: ["being_resolved", "resolved"],
      };
    }
    
    if (user) {
      where.userId = user;
    }
    
    if (status) {
      where.status = status.toLowerCase();
    }

    if (category) {
      where.category = category.toLowerCase();
    }

    if (outside) {
      where.outside = outside.toLowerCase();
    }

    if (priority) {
      where.priority = priority.toLowerCase();
    }

    if (building) {
      where.building = building.toUpperCase();
    }

    if (floor) {
      where.floor = floor;
    }

    const incidents = await IncidentModel.findAll({
      where,
    });

    return res.status(200).json(incidents);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch incidents",
      error: error.message,
    });
  }
};

async function getIncident(req, res) {
  try {
    const { incidentId } = req.params;

    const incident = await IncidentModel.findByPk(incidentId, {
      include: CommentModel,
    });

    if (!incident) {
      return res.status(404).json({ message: "Incident does not exist" });
    }

    return res.status(200).json(incident);
  } catch (error) {
    return res.status(500).json({ message: "Failed to retrieve incident", error: error.message });
  }
}

async function createIncident(req, res) {
  try {
    const { title, category, description, lat, long, staffDescription, building, floor, outside, priority, expectedResolution } = req.body;

    if (staffDescription && req.user.role !== "staff") {
      return res.status(403).json({
        message: "Only staff can set staffDescription",
      });
    }

    if (expectedResolution && req.user.role !== "staff") {
      return res.status(403).json({
        message: "Only staff can set expected resolution",
      });
    }

    if (priority && (req.user.role !== "staff" || req.user.role !== "admin")) {
      return res.status(403).json({
        message: "Only staff can set priority",
      });
    }

    const newIncident = await IncidentModel.create({
      title,
      category,
      description,
      staffDescription,
      building,
      floor,
      outside,
      priority,
      expectedResolution,
      lat,
      long,
      userId: req.user.userId,
    });

    return res.status(201).json(newIncident);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create new incident", error: error.message });
  }
}

async function updateIncident(req, res) {
  try {
    const { incidentId } = req.params;
    const { title, category, status, staffDescription, lat, long, expectedResolution, actualResolution, 
      building, floor, outside, priority } = req.body;

    const incident = await IncidentModel.findByPk(incidentId);

    if (!incident) {
      return res.status(404).json({ message: "Incident does not exist" });
    }

    if (req.user.role === "student") {
      if (title) {
        return res.status(403).json({
          message: "Students cannot update title",
        });
      }

      if (category) {
        return res.status(403).json({
          message: "Students cannot update category",
        });
      }

      if (status) {
        return res.status(403).json({
          message: "Students cannot update status",
        });
      }

      if (priority) {
        return res.status(403).json({
          message: "Only staff or admin can set priority",
        });
      }

      if (staffDescription) {
        return res.status(403).json({
          message: "Only staff or admin can set staffDescription",
        });
      }

      if (expectedResolution) {
        return res.status(403).json({
          message: "Only staff or admin can set expectedResolution",
        });
      }

      if (actualResolution) {
        return res.status(403).json({
          message: "Only staff or admin can set actualResolution",
        });
      }
    }

    await incident.update(req.body);
    return res.status(200).json({ incident });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to update incident", error: error.message });
  }
}

async function deleteIncident(req, res) {
  try {
    const { incidentId } = req.params;

    const incident = await IncidentModel.findByPk(incidentId);

    if (!incident) {
      return res.status(404).json({
        message: "Incident does not exist",
      });
    }

    if (req.user.role === "student") {
      if (req.user.userId !== incident.userId) {
        return res.status(403).json({
          message: "Cannot delete other user's incidents",
        });
      }

      if (incident.status === "resolved") {
        return res.status(403).json({
          message: "Resolved incidents cannot be deleted",
        });
      }
    }

    await incident.destroy();

    return res.status(200).json({
      message: "Incident deleted",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete incident",
      error: error.message,
    });
  }
}

async function getComments(req, res) {
  try {
    const { incidentId } = req.params;

    const incident = await IncidentModel.findByPk(incidentId);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    const comments = await CommentModel.findAll({
      where: {
        incidentId
      },
      include: [
        {
          model: UserModel,
          attributes: ["email", "role"],
        },
      ],
    });

    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve comments",
      error: error.message,
    });
  }
}

async function createComment(req, res) {
  try {
    const { incidentId } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    const incident = await IncidentModel.findByPk(incidentId);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    if (incident.status === "resolved") {
      return res.status(403).json({
        message: "Cannot comment on resolved incidents",
      });
    }

    const comment = await CommentModel.create({
      text,
      userId: req.user.userId,
      incidentId,
    });

    return res.status(201).json(comment);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create comment",
      error: error.message,
    });
  }
}

async function deleteComment(req, res) {
  try {
    const { incidentId, commentId } = req.params;

    const comment = await CommentModel.findOne({
      where: {
        id: commentId,
        incidentId: incidentId,
      },
    });

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    await comment.destroy();
    return res.status(200).json({ message: "Comment deleted" });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete comment",
      error: error.message,
    });
  }
}

async function flagComment(req, res) {
  try {
    const { commentId } = req.params;
    const userId = req.user.userId;

    const comment = await CommentModel.findByPk(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    const existingFlag = await CommentFlagModel.findOne({
      where: {
        userId,
        commentId,
      },
    });

    if (existingFlag) {
      return res.status(400).json({
        message: "You already flagged this comment",
      });
    }

    await CommentFlagModel.create({
      userId,
      commentId,
    });

    await comment.increment("flagCount");

    return res.status(200).json({
      message: "Comment flagged",
      flags: comment.flagCount + 1,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to flag comment",
      error: error.message,
    });
  }
}

export {  getIncidentList, getIncident, createIncident, updateIncident, deleteIncident, 
  getComments, createComment, deleteComment, flagComment };

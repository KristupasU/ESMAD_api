import { IncidentModel } from "../db.config.js";
export const canModifyIncident = async (req, res, next) => {
  const incident = await IncidentModel.findByPk(req.params.incidentId);

  if (!incident) {
    return res.status(404).json({
      message: "Incident not found",
    });
  }

  if (req.user.role === "admin" || req.user.role === "staff") {
    req.incident = incident;
    return next();
  }

  if (req.user.role !== "student") {
    return res.status(403).json({ message: "You do not have permission to modify incidents" });
  }

  if (incident.userId !== req.user.userId) {
    return res.status(403).json({ message: "You are not the owner of this incident" });
  }

  if (incident.status === "resolved") {
    return res.status(403).json({ message: "Resolved incidents cannot be modified" });
  }

  req.incident = incident;
  next();
};

export const validateIncident = (req, res, next) => {
  const { title, description, category, outside, building, floor, lat, long, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      message: "Title and description are required",
    });
  }

  const categories = [ "litter", "lighting", "noise", "plumbing", "accessibility", "safety", "furniture", "appliance" ];

  if (!category) {
    return res.status(400).json({ message: "Category is required", availableCategories: categories });
  }

  const normalizedCategory = category.trim().toLowerCase();

  if (!categories.includes(normalizedCategory)) {
    return res.status(400).json({ message: "Invalid category", allowedCategories: categories });
  }

  const outsideOptions = ["yes", "no"];

  if (!outside) {
    return res.status(400).json({ message: "Outside is required", allowedOptions: outsideOptions });
  }

  const normalizedOutside = outside.trim().toLowerCase();

  if (!outsideOptions.includes(normalizedOutside)) {
    return res.status(400).json({ message: "Choose the options: yes / no", allowedOptions: outsideOptions });
  }
  
  req.body.category = normalizedCategory;
  req.body.outside = normalizedOutside;
  
  if (normalizedOutside === "yes") {
  if (building || floor) {
    return res.status(400).json({ message: "For outdoor incidents building and floor cannot be selected" });
  }
  req.body.building = null;
  req.body.floor = null;
}

  if (normalizedOutside === "no") {
    if (!building || !floor) {
      return res.status(400).json({
        message: "Building and floor are required for indoor incidents",
        availableBuildings: "A, B, C, D, E",
        availableFloors: "1, 2, 3, 4"
      });
    }

    req.body.building = building.trim().toUpperCase();
    req.body.floor = floor;
  } 

  if (lat !== undefined && (lat > 90 || lat < -90)) {
    return res.status(400).json({
      message: "Latitude must be between -90 and 90",
    });
  }

  if (long !== undefined && (long > 180 || long < -180)) {
    return res.status(400).json({ message: "Longitude must be between -180 and 180" });
  }

  next();
};

export const requireAssignedRole = (req, res, next) => {
  const allowedRoles = ["student", "staff", "admin"];

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: "Your account does not have a valid role assigned",
    });
  }

  next();
};
import { UserModel } from "../db.config.js";

export const requireStatus = (...allowedStatuses) => {
  return (req, res, next) => {
    const { status } = req.user;

    if (!status) {
      return res.status(403).json({
        message: "Account status missing",
      });
    }

    if (status === "suspended") {
      return res.status(403).json({
        message: "Account suspended",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(403).json({
        message: `Requires account status: ${allowedStatuses.join(", ")}`,
      });
    }

    next();
  };
};
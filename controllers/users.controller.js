import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../db.config.js";
import { sequelize } from "../db.config.js";

export const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        msg: "Email and password are mandatory",
      });
    }

    if (!email.endsWith("@esmad.ipp.pt")) {
      return res.status(400).json({
        success: false,
        message: "Only organizational email addresses are allowed",
      });
    }

    const username = email.split("@")[0];

    let role;

    if (/^\d+$/.test(username)) {
      role = "student";
    } else if (/^[a-zA-Z]+$/.test(username)) {
      role = "staff";
    } else {
      return res.status(400).json({
        success: false,
        message:
          "Invalid organizational email format. Username must contain only numbers or only letters."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await UserModel.create({
      email,
      password: hashedPassword,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "User was registered successfully!",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      msg: "Error registering user",
      error: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, msg: "Username and password are mandatory" });


    const user = await UserModel.findOne({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        accessToken: null,
        msg: "Invalid credentials!",
      });
    }
    const token = jwt.sign(
      { sub: user.userId, role: user.role, status: user.status },
      process.env.JWT_SECRET,
      { expiresIn: "40m" }, // change later to shorter time
    );
    res.json({ accessToken: token });
  } catch (error) {
    console.error("Login error: ", error);
    res.status(500).json({ success: false, msg: "Error logging in user" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { email, role, password, status } = req.body;

    const user = await UserModel.findByPk(userId);
    if (!user) {
      res.status(404).json({ message: "Cannot find user with this id" });
    }

    if (email) {
      user.email = email;
    }

    const allowedRoles = ["student", "staff", "admin"];
    if (role) {
      const normalizedRole = role.trim().toLowerCase();

      if (!allowedRoles.includes(normalizedRole)) {
        return res.status(404).json({ message: "Invalid role", availableRoles: "student, staff, admin" });
      }
      user.role = normalizedRole;
    }

    if (password) {
      const bcrypt = await import("bcryptjs");
      user.password = await bcrypt.hash(password, 10);
    }

    const allowedStatus = ["pending", "active", "suspended"];

    if (status) {
      const normalizedStatus = status.trim().toLowerCase();
      if (!allowedStatus.includes(normalizedStatus)) {
        return res.status(404).json({ message: "Invalid status", availableStatus: "pending, active, suspended" });
      }
      user.status = normalizedStatus;
    }

    await user.save();
    return res.json({
      success: true,
      message: "User updated succesfully",
      user
    });
  } catch (error) {
    return res.status(500).json({ message: "Error updating user", error: error.message });
  }
};

export async function deleteUser(req, res) {
  try {
    const { userId } = req.params;
    const user = await UserModel.findByPk(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User does not exist" });
    }
    await user.destroy();
    return res.status(200).json({ success: true, message: "User was deleted succesfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
}

export async function getUserList(req, res) {
  try {
    const { status, role } = req.user;
    const where = {}
  
    if (status) {
      where.status = status.toLowerCase();
    }
  
    if (role) {
      where.role = role.toLowerCase();
    }

    const users = await UserModel.findAll({
      attributes: {
        where,
        exclude: ["password"],
      },
    });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Failed to retrieve users", error: error.message });
  }
}

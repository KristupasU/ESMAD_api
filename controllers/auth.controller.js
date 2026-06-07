import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ msg: "No token provided!" });
    }

    const [scheme, token] = authHeader.split(" ");
    if (scheme !== "Bearer" || !token) {
      return res
        .status(401)
        .json({ msg: "Invalid Authorization format. Use: Bearer <token>" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    req.user = {
        userId: decoded.sub,
        role: decoded.role,
        status: decoded.status,
    }
    
    next();
  
  } catch (error) {
  console.log("JWT ERROR:", error.message);
    if (error.name === "TokenExpiredError")
      return res.status(401).json({ msg: "Token has expired" });
    else if (error.name === "JsonWebTokenError")
      return res.status(401).json({ msg: "Invalid token" });
    else return res.status(401).json({ msg: "Error verifying token" });
  }
};

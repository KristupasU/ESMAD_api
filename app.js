import "dotenv/config";
import express from "express";
import IncidentsRoutes from "./routes/incidents.routes.js";
import UserRoutes from "./routes/users.routes.js";

const app = express();
const HOST = process.env.HOST;
const PORT = process.env.PORT;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API is running'
    });
});

app.use("/users", UserRoutes);
app.use("/incidents", IncidentsRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    description: error.message || "Internal server error",
    errors: error.errors || null,
  });
});

app.listen(PORT, () => {
  console.log(`App listening at http://${HOST}:${PORT}/`);
});

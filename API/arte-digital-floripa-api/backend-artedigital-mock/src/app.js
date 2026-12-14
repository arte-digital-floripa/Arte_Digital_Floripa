import express from "express";
import swaggerUi from "swagger-ui-express";
import prisma from "./libs/prisma.js";
import swaggerSpec from "./docs/swagger.js";
import artistRoutes from "./routes/artistRoutes.js";
import artworkRoutes from "./routes/artworkRoutes.js";

const app = express();

// Middleware CORS para permitir chamadas do frontend em producao e desenvolvimento
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

// Documentacao OpenAPI / Swagger UI
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "Arte Digital Floripa API - Docs",
  })
);

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "Arte Digital Floripa API",
    docs: "/api-docs",
  });
});

app.use("/api/artists", artistRoutes);
app.use("/api/artwork", artworkRoutes);
app.use("/api/artworks", artworkRoutes);

// Health check do banco de dados PostgreSQL
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
    });
  } catch (error) {
    console.error("Health check falhou: ", error);
    res.status(500).json({
      status: "error",
    });
  }
});

export default app;

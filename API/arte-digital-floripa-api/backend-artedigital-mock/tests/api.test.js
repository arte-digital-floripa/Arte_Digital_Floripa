import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const prismaMock = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
  artists: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  artworks: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
}));

vi.mock("../src/libs/prisma.js", () => ({
  default: prismaMock,
}));

import app from "../src/app.js";

const SAMPLE_ARTWORK = {
  id: "fcffc-003",
  artist_id: "aldo-beck",
  title: "Casa da Câmara",
  date: "1976",
  category: "Paisagem",
  medium: "Óleo sobre tela",
  description: "Pintura da Casa de Câmara e Cadeia de Florianópolis.",
  dimensoes: "40 x 50 cm",
  remote_url:
    "https://res.cloudinary.com/qvhx5p4e/image/upload/arte-digital-floripa/obras/fcffc-003.webp",
  largura: 2000,
  altura: 1600,
};

const SAMPLE_ARTIST = {
  id: "aldo-beck",
  name: "Aldo Beck",
  bio: null,
  photo_url: null,
  category: "Paisagem",
  lifespan: null,
  artworks: [SAMPLE_ARTWORK],
};

describe("Arte Digital Floripa API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  describe("Sistema, CORS e Documentação Swagger", () => {
    it("GET / retorna status ok e link da documentação", async () => {
      const res = await request(app).get("/");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: "ok",
        service: "Arte Digital Floripa API",
        docs: "/api-docs",
      });
      expect(res.headers["access-control-allow-origin"]).toBe("*");
    });

    it("OPTIONS responde 204 para preflight CORS", async () => {
      const res = await request(app).options("/api/artists");
      expect(res.status).toBe(204);
      expect(res.headers["access-control-allow-methods"]).toContain("GET");
    });

    it("GET /api/health retorna 200 quando o banco responde SELECT 1", async () => {
      prismaMock.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: "ok" });
      expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it("GET /api/health retorna 500 quando o banco falha", async () => {
      prismaMock.$queryRaw.mockRejectedValueOnce(new Error("DB offline"));
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ status: "error" });
    });

    it("GET /api-docs.json retorna especificação OpenAPI 3.0 válida", async () => {
      const res = await request(app).get("/api-docs.json");
      expect(res.status).toBe(200);
      expect(res.body.openapi).toBe("3.0.3");
      expect(res.body.paths).toHaveProperty("/api/artists");
      expect(res.body.paths).toHaveProperty("/api/artworks");
      expect(res.body.paths).toHaveProperty("/api/health");
    });

    it("GET /api-docs/ serve a interface HTML do Swagger UI", async () => {
      const res = await request(app).get("/api-docs/");
      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("text/html");
      expect(res.text).toContain("swagger-ui");
      expect(res.text).toContain("Arte Digital Floripa API - Docs");
    });
  });

  describe("Rotas de Artistas (/api/artists)", () => {
    it("GET /api/artists retorna lista de artistas com obras", async () => {
      prismaMock.artists.findMany.mockResolvedValueOnce([SAMPLE_ARTIST]);
      const res = await request(app).get("/api/artists");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([SAMPLE_ARTIST]);
      expect(prismaMock.artists.findMany).toHaveBeenCalledWith({
        include: { artworks: true },
      });
    });

    it("GET /api/artists retorna 500 em caso de falha do banco", async () => {
      prismaMock.artists.findMany.mockRejectedValueOnce(new Error("Timeout"));
      const res = await request(app).get("/api/artists");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Erro ao buscar artistas" });
    });

    it("GET /api/artists/:id retorna o artista quando encontrado", async () => {
      prismaMock.artists.findUnique.mockResolvedValueOnce(SAMPLE_ARTIST);
      const res = await request(app).get("/api/artists/aldo-beck");
      expect(res.status).toBe(200);
      expect(res.body).toEqual(SAMPLE_ARTIST);
      expect(prismaMock.artists.findUnique).toHaveBeenCalledWith({
        where: { id: "aldo-beck" },
        include: { artworks: true },
      });
    });

    it("GET /api/artists/:id retorna 404 quando não encontrado", async () => {
      prismaMock.artists.findUnique.mockResolvedValueOnce(null);
      const res = await request(app).get("/api/artists/inexistente");
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: "Artista não encontrado" });
    });

    it("GET /api/artists/:id retorna 500 em erro interno", async () => {
      prismaMock.artists.findUnique.mockRejectedValueOnce(new Error("DB err"));
      const res = await request(app).get("/api/artists/aldo-beck");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Erro ao buscar artista" });
    });

    it("GET /api/artists/:id/artworks retorna as obras do artista", async () => {
      prismaMock.artworks.findMany.mockResolvedValueOnce([SAMPLE_ARTWORK]);
      const res = await request(app).get("/api/artists/aldo-beck/artworks");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([SAMPLE_ARTWORK]);
      expect(prismaMock.artworks.findMany).toHaveBeenCalledWith({
        where: { artist_id: "aldo-beck" },
      });
    });

    it("GET /api/artists/:id/artworks retorna 500 em erro interno", async () => {
      prismaMock.artworks.findMany.mockRejectedValueOnce(new Error("DB err"));
      const res = await request(app).get("/api/artists/aldo-beck/artworks");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Erro ao buscar obras do artista" });
    });
  });

  describe("Rotas de Obras (/api/artworks e alias /api/artwork)", () => {
    it("GET /api/artworks retorna todas as obras", async () => {
      prismaMock.artworks.findMany.mockResolvedValueOnce([SAMPLE_ARTWORK]);
      const res = await request(app).get("/api/artworks");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([SAMPLE_ARTWORK]);
    });

    it("GET /api/artwork (alias legado) retorna todas as obras", async () => {
      prismaMock.artworks.findMany.mockResolvedValueOnce([SAMPLE_ARTWORK]);
      const res = await request(app).get("/api/artwork");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([SAMPLE_ARTWORK]);
    });

    it("GET /api/artworks retorna 500 em erro interno", async () => {
      prismaMock.artworks.findMany.mockRejectedValueOnce(new Error("DB err"));
      const res = await request(app).get("/api/artworks");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Erro ao buscar obras" });
    });

    it("GET /api/artworks/:id retorna a obra encontrada", async () => {
      prismaMock.artworks.findUnique.mockResolvedValueOnce(SAMPLE_ARTWORK);
      const res = await request(app).get("/api/artworks/fcffc-003");
      expect(res.status).toBe(200);
      expect(res.body).toEqual(SAMPLE_ARTWORK);
      expect(prismaMock.artworks.findUnique).toHaveBeenCalledWith({
        where: { id: "fcffc-003" },
      });
    });

    it("GET /api/artwork/:id (alias legado) retorna 404 quando não encontrada", async () => {
      prismaMock.artworks.findUnique.mockResolvedValueOnce(null);
      const res = await request(app).get("/api/artwork/nao-existe");
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: "Obra não encontrada" });
    });

    it("GET /api/artworks/:id retorna 500 em erro interno", async () => {
      prismaMock.artworks.findUnique.mockRejectedValueOnce(new Error("DB err"));
      const res = await request(app).get("/api/artworks/fcffc-003");
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: "Erro ao buscar obra" });
    });
  });
});

const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Arte Digital Floripa API",
    version: "1.0.0",
    description:
      "API REST oficial do projeto Arte Digital Floripa (Fundação Cultural de Florianópolis Franklin Cascaes / Unicesusc). Fornece acesso de leitura ao acervo digitalizado de artistas e obras armazenado em PostgreSQL (Prisma ORM).",
  },
  servers: [
    {
      url: "https://arte-digital-floripa-api.onrender.com",
      description: "Produção (Render)",
    },
    {
      url: "http://localhost:3000",
      description: "Desenvolvimento local",
    },
  ],
  tags: [
    {
      name: "Sistema",
      description: "Status do serviço e verificação de saúde do banco de dados",
    },
    {
      name: "Artistas",
      description: "Consulta de artistas catalogados e suas respectivas obras",
    },
    {
      name: "Obras",
      description: "Consulta do catálogo de obras digitalizadas do acervo",
    },
  ],
  paths: {
    "/": {
      get: {
        tags: ["Sistema"],
        summary: "Informações básicas do serviço",
        responses: {
          200: {
            description: "Serviço operacional",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ServiceInfoResponse" },
              },
            },
          },
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Sistema"],
        summary: "Health check da API e conexão com PostgreSQL",
        description:
          "Executa `SELECT 1` no banco de dados via Prisma para validar conectividade.",
        responses: {
          200: {
            description: "API e banco de dados saudáveis",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthResponse" },
              },
            },
          },
          500: {
            description: "Falha ao conectar no banco de dados",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "error" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/artists": {
      get: {
        tags: ["Artistas"],
        summary: "Lista todos os artistas com suas obras",
        responses: {
          200: {
            description: "Lista completa de artistas do acervo",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ArtistWithArtworks" },
                },
              },
            },
          },
          500: {
            description: "Erro interno ao consultar artistas",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/artists/{id}": {
      get: {
        tags: ["Artistas"],
        summary: "Busca detalhes de um artista específico pelo ID (slug)",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador (slug) do artista",
            schema: { type: "string", example: "aldo-beck" },
          },
        ],
        responses: {
          200: {
            description: "Detalhes do artista encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArtistWithArtworks" },
              },
            },
          },
          404: {
            description: "Artista não encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Erro interno ao consultar artista",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/artists/{id}/artworks": {
      get: {
        tags: ["Artistas"],
        summary: "Lista todas as obras pertencentes a um artista",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador (slug) do artista",
            schema: { type: "string", example: "tercio-da-gama" },
          },
        ],
        responses: {
          200: {
            description: "Lista de obras do artista",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Artwork" },
                },
              },
            },
          },
          500: {
            description: "Erro interno ao consultar obras do artista",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/artworks": {
      get: {
        tags: ["Obras"],
        summary: "Lista todas as obras do acervo",
        description:
          "Também acessível pelo alias legado `GET /api/artwork` para compatibilidade.",
        responses: {
          200: {
            description: "Lista completa de obras cadastradas",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Artwork" },
                },
              },
            },
          },
          500: {
            description: "Erro interno ao consultar obras",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/artworks/{id}": {
      get: {
        tags: ["Obras"],
        summary: "Busca os detalhes de uma obra específica pelo ID",
        description:
          "Também acessível pelo alias legado `GET /api/artwork/{id}` para compatibilidade.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador único da obra no acervo",
            schema: { type: "string", example: "fcffc-003" },
          },
        ],
        responses: {
          200: {
            description: "Detalhes da obra encontrada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Artwork" },
              },
            },
          },
          404: {
            description: "Obra não encontrada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          500: {
            description: "Erro interno ao consultar obra",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      ServiceInfoResponse: {
        type: "object",
        properties: {
          status: { type: "string", example: "ok" },
          service: { type: "string", example: "Arte Digital Floripa API" },
          docs: { type: "string", example: "/api-docs" },
        },
      },
      HealthResponse: {
        type: "object",
        properties: {
          status: { type: "string", example: "ok" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "Recurso não encontrado" },
        },
      },
      Artwork: {
        type: "object",
        properties: {
          id: { type: "string", example: "fcffc-003" },
          artist_id: { type: "string", nullable: true, example: "aldo-beck" },
          title: { type: "string", example: "Casa da Câmara" },
          date: { type: "string", nullable: true, example: "1976" },
          category: { type: "string", nullable: true, example: "Paisagem" },
          medium: {
            type: "string",
            nullable: true,
            example: "Óleo sobre tela",
          },
          description: {
            type: "string",
            nullable: true,
            example:
              "Pintura em óleo sobre tela da Casa de Câmara e Cadeia de Florianópolis.",
          },
          dimensoes: {
            type: "string",
            nullable: true,
            example: "40 x 50 cm",
          },
          remote_url: {
            type: "string",
            format: "uri",
            example:
              "https://res.cloudinary.com/qvhx5p4e/image/upload/arte-digital-floripa/obras/fcffc-003.webp",
          },
          largura: {
            type: "integer",
            description: "Largura da imagem digital em pixels",
            example: 2000,
          },
          altura: {
            type: "integer",
            description: "Altura da imagem digital em pixels",
            example: 1600,
          },
        },
      },
      Artist: {
        type: "object",
        properties: {
          id: { type: "string", example: "aldo-beck" },
          name: { type: "string", example: "Aldo Beck" },
          bio: { type: "string", nullable: true, example: null },
          photo_url: {
            type: "string",
            format: "uri",
            nullable: true,
            example: null,
          },
          category: { type: "string", nullable: true, example: "Paisagem" },
          lifespan: { type: "string", nullable: true, example: null },
        },
      },
      ArtistWithArtworks: {
        allOf: [
          { $ref: "#/components/schemas/Artist" },
          {
            type: "object",
            properties: {
              artworks: {
                type: "array",
                items: { $ref: "#/components/schemas/Artwork" },
              },
            },
          },
        ],
      },
    },
  },
};

export default swaggerSpec;

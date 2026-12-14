import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import prisma from '../src/libs/prisma.js';

const CATALOG_PATH = path.resolve(
  process.cwd(),
  '../../../arquivos-locais/Obras/catalogo_95_obras.json'
);

async function main() {
  if (!fs.existsSync(CATALOG_PATH)) {
    throw new Error(`Catalogo nao encontrado em: ${CATALOG_PATH}`);
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const { artists, artworks } = catalog;

  console.log(`Carregando ${artists.length} artistas e ${artworks.length} obras no Neon...`);

  // Limpa registros anteriores para substituir 100% pelos dados reais da FCFFC
  await prisma.$transaction(async (tx) => {
    await tx.artworks.deleteMany({});
    await tx.artists.deleteMany({});

    await tx.artists.createMany({
      data: artists,
    });

    await tx.artworks.createMany({
      data: artworks,
    });
  });

  const [artistCount, artworkCount] = await Promise.all([
    prisma.artists.count(),
    prisma.artworks.count(),
  ]);

  console.log(`Seed concluido no Neon! Artists: ${artistCount} | Artworks: ${artworkCount}`);
}

main()
  .catch((err) => {
    console.error('Erro no seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

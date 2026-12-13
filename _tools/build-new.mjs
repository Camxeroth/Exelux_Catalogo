import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '..');
const IMG = path.join(ROOT, 'site', 'assets', 'img');
fs.mkdirSync(IMG, { recursive: true });

// Cada producto nuevo: carpeta de origen y orden de sus fotos (4:5, sin recortes).
const groups = [
  {
    folder: 'buso galleta a 8',
    images: [
      { base: 'p8-1', needle: 'Abanico', label: 'muestrario de colores' },
      { base: 'p8-2', needle: 'punto waffle.png', label: 'frente beige' },
      { base: 'p8-3', needle: 'punto waffle trasera', label: 'espalda beige' },
    ],
  },
  {
    folder: 'busos de navidad a 10',
    images: [
      { base: 'p10n-1', needle: 'renos y abetos', label: 'jersey navideño' },
      { base: 'p10n-2', needle: 'tejidos en fila', label: 'jerséis navideños' },
    ],
  },
  {
    folder: 'busos galleta a 10',
    images: [
      { base: 'p10g-1', needle: 'verde oliva', label: 'térmica manga larga' },
      { base: 'p10g-2', needle: 'Muestrario', label: 'muestrario de tonos' },
    ],
  },
  {
    folder: 'chaqueta 25',
    images: [
      { base: 'j25-1', needle: 'Profile', label: 'chaqueta de perfil' },
      { base: 'j25-2', needle: 'Back View', label: 'chaqueta espalda' },
      { base: 'j25-3', needle: 'Product Shot', label: 'chaqueta frente' },
    ],
  },
  {
    folder: 'chompa tipo hoodie 15',
    images: [
      { base: 'h15-1', needle: 'Bordado Swtr', label: 'bordado Stwd' },
      { base: 'h15-2', needle: 'Sudadera gris', label: 'hoodie gris' },
      { base: 'h15-3', needle: 'logo Stunt', label: 'hoodie negro Stunt' },
      { base: 'h15-4', needle: 'graffiti SMP', label: 'hoodie negro SMP' },
      { base: 'h15-5', needle: 'logo iMS', label: 'bordado iMS' },
      { base: 'h15-6', needle: 'Sudaderas apiladas', label: 'hoodies apilados' },
    ],
  },
  {
    folder: 'corte sirena 15',
    images: [
      { base: 'ps15-1', needle: 'Pila', label: 'pila de vaqueros' },
      { base: 'ps15-2', needle: 'campana', label: 'corte sirena' },
    ],
  },
  {
    folder: 'jeans baggy15',
    images: [
      { base: 'jb15-1', needle: 'Pila', label: 'pila de vaqueros' },
      { base: 'jb15-2', needle: 'rectos azul', label: 'jean baggy' },
    ],
  },
  {
    folder: 'jeans cargo 15',
    images: [
      { base: 'jc15-1', needle: 'Pila', label: 'pila de cargos' },
      { base: 'jc15-2', needle: 'azules de perfil', label: 'cargo azul perfil' },
      { base: 'jc15-3', needle: 'azules sobre fondo', label: 'cargo azul frente' },
      { base: 'jc15-4', needle: 'gris carbón', label: 'cargo gris' },
      { base: 'jc15-5', needle: 'negros desgastados con rotos', label: 'cargo negro roto' },
      { base: 'jc15-6', needle: 'negros desgastados.png', label: 'cargo negro' },
    ],
  },
  {
    folder: 'sueteres con boton 12',
    images: [
      { base: 'sb12-1', needle: 'Henley', label: 'henley negro' },
      { base: 'sb12-2', needle: 'perfil', label: 'henley perfil' },
    ],
  },
  {
    folder: 'wailer 15',
    images: [
      { base: 'wl15-1', needle: 'Pila', label: 'pila de vaqueros' },
      { base: 'wl15-2', needle: 'pierna ancha', label: 'wailer índigo' },
    ],
  },
];

function findFile(files, needle) {
  const lower = needle.toLocaleLowerCase('es');
  const match = files.find((file) => file.toLocaleLowerCase('es').endsWith(lower))
    || files.find((file) => file.toLocaleLowerCase('es').includes(lower));
  if (!match) throw new Error(`No se encontró "${needle}"`);
  return match;
}

async function encodeImage(input, base, label) {
  for (const width of [480, 960]) {
    const pipeline = sharp(input).rotate().resize({ width, withoutEnlargement: true, fit: 'inside' });
    const [webp, avif] = await Promise.all([
      pipeline.clone().webp({ quality: width <= 500 ? 80 : 82, effort: 5, smartSubsample: true }).toFile(path.join(IMG, `${base}-${width}.webp`)),
      pipeline.clone().avif({ quality: width <= 500 ? 50 : 52, effort: 4, chromaSubsampling: '4:2:0' }).toFile(path.join(IMG, `${base}-${width}.avif`)),
    ]);
    console.log(`  ${base}-${width}  ${label}  webp ${(webp.size / 1024).toFixed(0)}kb  avif ${(avif.size / 1024).toFixed(0)}kb`);
  }
}

for (const group of groups) {
  const dir = path.join(ROOT, group.folder);
  const files = fs.readdirSync(dir).filter((file) => /\.(png|jpe?g)$/i.test(file));
  console.log(`\n${group.folder}`);
  for (const image of group.images) {
    const file = findFile(files, image.needle);
    await encodeImage(path.join(dir, file), image.base, image.label);
  }
}

console.log('\nListo: 28 imágenes nuevas en 480/960 AVIF + WebP.');

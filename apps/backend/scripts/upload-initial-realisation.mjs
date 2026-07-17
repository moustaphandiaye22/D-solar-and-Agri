import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import pg from 'pg';

const { Client } = pg;

const root = resolve(import.meta.dirname, '../../..');
const envPath = join(root, 'apps/backend/.env');
const videoPath = join(root, 'apps/frontend/public/realisation .mp4');

const env = Object.fromEntries(
  readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const separator = line.indexOf('=');
      const key = line.slice(0, separator);
      const value = line.slice(separator + 1).replace(/^"|"$/g, '');
      return [key, value];
    }),
);

const title = 'Installation photovoltaïque à Yoff';
const description =
  "Maison résidentielle située à Yoff Résidence équipée de 8 climatiseurs, de ventilateurs, d'un réfrigérateur, de deux congélateurs et d'un ascenseur. L'installation photovoltaïque proposée comprend une puissance de 30 kWc, associée à un système de stockage d'énergie de 60 kWh, afin d'assurer l'alimentation des équipements et l'autonomie énergétique du bâtiment";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

const upload = await cloudinary.uploader.upload(videoPath, {
  resource_type: 'video',
  folder: 'solar-marketplace/realisations',
  access_mode: 'public',
});

const client = new Client({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();

const existing = await client.query(
  'select id from "Realisation" where title = $1 order by "createdAt" desc limit 1',
  [title],
);

let result;
if (existing.rowCount) {
  await client.query(
    'update "Realisation" set description = $1, "videoUrl" = $2, "publicId" = $3, "isPublished" = true, "updatedAt" = now() where id = $4',
    [description, upload.secure_url, upload.public_id, existing.rows[0].id],
  );
  result = { action: 'updated', id: existing.rows[0].id };
} else {
  const inserted = await client.query(
    'insert into "Realisation" (id, title, description, "videoUrl", "publicId", "isPublished", "createdAt", "updatedAt") values (gen_random_uuid()::text, $1, $2, $3, $4, true, now(), now()) returning id',
    [title, description, upload.secure_url, upload.public_id],
  );
  result = { action: 'created', id: inserted.rows[0].id };
}

await client.end();

console.log(JSON.stringify({
  ...result,
  url: upload.secure_url,
  publicId: upload.public_id,
}, null, 2));

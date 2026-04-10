import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as path from 'path';

async function main() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'docs_app',
    entities: [path.join(__dirname, '../src/**/*.entity{.ts,.js}')],
    synchronize: true,
  });
  await ds.initialize();

  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const repo = ds.getRepository('users');
  const exists = await repo.findOne({ where: { email } });

  if (exists) {
    console.log(`User ${email} already exists -- skipping.`);
  } else {
    await repo.save({ email, passwordHash: await bcrypt.hash(password, 10), name: 'Admin', role: 'admin' });
    console.log(`Created admin: ${email} / ${password}`);
  }
  await ds.destroy();
}

main().catch(err => { console.error(err); process.exit(1); });

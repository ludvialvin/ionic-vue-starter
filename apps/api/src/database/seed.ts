import * as bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source';
import { User } from '../users/user.entity';

const SALT_ROUNDS = 10;

async function seed() {
  const dataSource = await AppDataSource.initialize();
  const userRepository = dataSource.getRepository(User);

  const email = process.env.SEED_EMAIL ?? 'admin@example.com';
  const password = process.env.SEED_PASSWORD ?? 'admin123';
  const name = process.env.SEED_NAME ?? 'Admin';

  const existing = await userRepository.findOne({ where: { email } });
  if (existing) {
    console.log(`Seed dilewati: user ${email} sudah ada.`);
    await dataSource.destroy();
    return;
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = userRepository.create({
    name,
    email,
    password: hashedPassword,
  });

  await userRepository.save(user);
  console.log(`User seed berhasil dibuat: ${email} (password: ${password})`);

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Seed gagal:', error);
  process.exit(1);
});

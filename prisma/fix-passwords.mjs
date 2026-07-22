import bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

async function main() {
  const { prisma } = await import('../src/helpers/db.js');
  
  console.log('Fixing passwords...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const result = await prisma.user.updateMany({
    where: {
      password: 'password123'
    },
    data: {
      password: hashedPassword
    }
  });

  console.log(`✅ Updated ${result.count} users with hashed passwords.`);
  process.exit(0);
}

main().catch(console.error);

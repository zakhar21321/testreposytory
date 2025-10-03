import { initDb, db } from '../src/storage/db.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

initDb();

const now = new Date().toISOString();
const userId = uuidv4();
const email = 'demo@example.com';
const passwordHash = await bcrypt.hash('password123', 12);

db.prepare('INSERT OR IGNORE INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
  .run(userId, email, passwordHash, now);

for (let i = 1; i <= 5; i++) {
  const ideaId = uuidv4();
  db.prepare('INSERT OR IGNORE INTO ideas (id, user_id, title, description, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(ideaId, userId, `Идея №${i}`, `Описание идеи №${i}. Это пример для демонстрации приложения.`, now);
}

console.log('Seed complete. Demo user:', email, 'password: password123');


import express from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../storage/db.js';

export const router = express.Router();

router.get('/signup', (req, res) => {
  res.render('auth/signup');
});

router.post(
  '/signup',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/signup', { errors: errors.array() });
    }
    const { email, password } = req.body;
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(400).render('auth/signup', { errors: [{ msg: 'Email already in use' }] });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();
    db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
      .run(userId, email, passwordHash, new Date().toISOString());
    req.session.user = { id: userId, email };
    res.redirect('/');
  }
);

router.get('/login', (req, res) => {
  res.render('auth/login');
});

router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/login', { errors: errors.array() });
    }
    const { email, password } = req.body;
    const user = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }] });
    }
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }] });
    }
    req.session.user = { id: user.id, email };
    res.redirect('/');
  }
);

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

export function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}


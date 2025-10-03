import express from 'express';
import { body, validationResult } from 'express-validator';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../storage/db.js';
import { requireAuth } from './auth.js';

export const router = express.Router();

router.get('/ideas', (req, res) => {
  const ideas = db
    .prepare(`
      SELECT i.*, u.email as author,
        (SELECT COUNT(*) FROM likes l WHERE l.idea_id = i.id) as likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.idea_id = i.id) as comments_count
      FROM ideas i
      JOIN users u ON u.id = i.user_id
      ORDER BY i.created_at DESC
    `)
    .all();
  res.render('ideas/index', { ideas });
});

router.get('/ideas/new', requireAuth, (req, res) => {
  res.render('ideas/new');
});

router.post(
  '/ideas',
  requireAuth,
  body('title').isLength({ min: 3, max: 120 }).trim().escape(),
  body('description').isLength({ min: 10, max: 5000 }).trim(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('ideas/new', { errors: errors.array() });
    }
    const id = uuidv4();
    const { title, description } = req.body;
    db.prepare('INSERT INTO ideas (id, user_id, title, description, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, req.session.user.id, title, description, new Date().toISOString());
    res.redirect(`/ideas/${id}`);
  }
);

router.get('/ideas/:id', (req, res) => {
  const idea = db
    .prepare(
      `SELECT i.*, u.email as author FROM ideas i JOIN users u ON u.id = i.user_id WHERE i.id = ?`
    )
    .get(req.params.id);
  if (!idea) return res.status(404).render('errors/404');
  const comments = db
    .prepare(
      `SELECT c.*, u.email as author FROM comments c JOIN users u ON u.id = c.user_id WHERE c.idea_id = ? ORDER BY c.created_at ASC`
    )
    .all(req.params.id);
  const likesCount = db.prepare('SELECT COUNT(*) as n FROM likes WHERE idea_id = ?').get(req.params.id).n;
  const userLiked = req.session.user
    ? !!db.prepare('SELECT 1 FROM likes WHERE idea_id = ? AND user_id = ?').get(req.params.id, req.session.user.id)
    : false;
  res.render('ideas/show', { idea, comments, likesCount, userLiked });
});

router.post('/ideas/:id/like', requireAuth, (req, res) => {
  try {
    db.prepare('INSERT INTO likes (user_id, idea_id, created_at) VALUES (?, ?, ?)')
      .run(req.session.user.id, req.params.id, new Date().toISOString());
  } catch (e) {
    // ignore duplicate like
  }
  res.redirect(`/ideas/${req.params.id}`);
});

router.post(
  '/ideas/:id/comments',
  requireAuth,
  body('body').isLength({ min: 1, max: 2000 }).trim(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).redirect(`/ideas/${req.params.id}`);
    }
    const id = uuidv4();
    db.prepare('INSERT INTO comments (id, user_id, idea_id, body, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, req.session.user.id, req.params.id, req.body.body, new Date().toISOString());
    res.redirect(`/ideas/${req.params.id}`);
  }
);


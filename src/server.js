import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import SQLiteStoreFactory from 'connect-sqlite3';
import helmet from 'helmet';
import morgan from 'morgan';
import csrf from 'csurf';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './storage/db.js';
import fs from 'fs';
import expressLayouts from 'express-ejs-layouts';
import { router as authRouter } from './routes/auth.js';
import { router as ideasRouter } from './routes/ideas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

// Static assets
app.use('/public', express.static(path.join(__dirname, 'public')));

// Security and logging
app.use(helmet());
app.use(morgan('dev'));

// Body parsing
app.use(express.urlencoded({ extended: true }));

// Sessions
const SQLiteStore = SQLiteStoreFactory(session);
const sessionsDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(sessionsDir)) {
  fs.mkdirSync(sessionsDir, { recursive: true });
}
app.use(
  session({
    store: new SQLiteStore({ db: 'sessions.sqlite', dir: sessionsDir }),
    secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 7 }
  })
);

// CSRF
app.use(csrf());

// Expose locals
app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken();
  res.locals.currentUser = req.session.user || null;
  next();
});

// Routes
app.use('/', authRouter);
app.use('/', ideasRouter);

app.get('/', (req, res) => {
  res.render('home');
});

// 404
app.use((req, res) => {
  res.status(404).render('errors/404');
});

// Errors
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).send('Invalid CSRF token');
  }
  res.status(500).send('Internal Server Error');
});

const PORT = process.env.PORT || 3000;

initDb();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


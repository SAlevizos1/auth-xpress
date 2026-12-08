import express from 'express';
import bodyParser from 'body-parser';
import cookieSession from 'cookie-session';
import { AppRouter } from './AppRouter.js';
// Importing the controllers runs their decorators, which register the routes.
import './controllers/LoginController.js';
import './controllers/RootController.js';

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieSession({
  name: 'session',
  keys: [process.env.SESSION_SECRET ?? 'dev-only-secret-change-me'],
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
}));

app.use(AppRouter.getInstance());

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});

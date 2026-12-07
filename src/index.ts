import express, { type Request, type Response } from 'express';
import { router } from './routes/loginRoutes.js';
import bodyParser from 'body-parser';
import cookieSession from 'cookie-session';

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieSession({
  name: 'session',
  keys: [process.env.SESSION_SECRET ?? 'dev-only-secret-change-me'],
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
}));

app.use(router);

app.get('/', (req: Request, res: Response) => {
  if (req.session?.loggedIn) {
    res.send('You are logged in. <a href="/protected">Protected page</a> | <a href="/logout">Logout</a>');
  } else {
    res.send('You are not logged in. <a href="/login">Login</a>');
  }
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
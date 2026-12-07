import express, { type Request, type Response } from 'express';
import { router } from './routes/loginRoutes.js';
import bodyParser from 'body-parser';
import cookieSession from 'cookie-session';

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieSession({
  name: 'session',
  keys: ['your-secret-key'],
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
}));

app.use(router);

app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to the home page!');
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
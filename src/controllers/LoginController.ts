import type { Request, Response } from 'express';
import { bodyValidator, controller, get, post } from './decorators/index.js';

interface RequestWithBody extends Request {
    body: {
        username: string;
        password: string;
    };
}

// Demo credentials. Override with env vars; replace with a real user store later.
const VALID_USERNAME = process.env.APP_USERNAME ?? 'admin';
const VALID_PASSWORD = process.env.APP_PASSWORD ?? 'password';

@controller()
export class LoginController {
    @get('/login')
    getLogin(req: Request, res: Response): void {
        res.send(`
            <form action="/login" method="post">
                <label for="username">Username:</label>
                <input type="text" id="username" name="username" required>
                <br>
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" required>
                <br>
                <button type="submit">Login</button>
            </form>
        `);
    }

    @post('/login')
    @bodyValidator('username', 'password')
    postLogin(req: RequestWithBody, res: Response): void {
        const { username, password } = req.body;

        if (username !== VALID_USERNAME || password !== VALID_PASSWORD) {
            res.status(401).send('Invalid username or password. <a href="/login">Try again</a>.');
            return;
        }

        req.session = { loggedIn: true };
        res.redirect('/');
    }

    @get('/logout')
    logout(req: Request, res: Response): void {
        req.session = null;
        res.redirect('/');
    }
}

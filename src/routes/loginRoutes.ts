import { Router, type NextFunction, type Request, type Response } from 'express';

interface RequestWithBody extends Request {
    body: {
        username?: string;
        password?: string;
    };
}

// Demo credentials. Override with env vars; replace with a real user store later.
const VALID_USERNAME = process.env.APP_USERNAME ?? 'admin';
const VALID_PASSWORD = process.env.APP_PASSWORD ?? 'password';

function requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (req.session?.loggedIn) {
        next();
        return;
    }
    res.status(403).send('Not permitted. Please <a href="/login">log in</a>.');
}

const router = Router();

router.get('/login', (req: Request, res: Response) => {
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
});

router.post('/login', (req: RequestWithBody, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
        res.status(400).send('Username and password are required.');
        return;
    }

    if (username !== VALID_USERNAME || password !== VALID_PASSWORD) {
        res.status(401).send('Invalid username or password. <a href="/login">Try again</a>.');
        return;
    }

    req.session = { loggedIn: true };
    res.redirect('/');
});

router.get('/logout', (req: Request, res: Response) => {
    req.session = null;
    res.redirect('/');
});

router.get('/protected', requireAuth, (req: Request, res: Response) => {
    res.send('Welcome to the protected route, logged in user.');
});

export { router };

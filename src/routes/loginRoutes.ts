import { Router, type Request, type Response } from 'express';

interface RequestWithBody extends Request {
    body: {
        username?: string;
        password?: string;
    };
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

    res.send(`Received login data: Username - ${username}, Password - ${password}`);
});

export { router };
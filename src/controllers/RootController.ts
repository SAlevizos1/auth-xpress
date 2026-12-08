import type { Request, Response } from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { controller, get, use } from './decorators/index.js';

@controller()
export class RootController {
    @get('/')
    getRoot(req: Request, res: Response): void {
        if (req.session?.loggedIn) {
            res.send('You are logged in. <a href="/protected">Protected page</a> | <a href="/logout">Logout</a>');
        } else {
            res.send('You are not logged in. <a href="/login">Login</a>');
        }
    }

    @get('/protected')
    @use(requireAuth)
    getProtected(req: Request, res: Response): void {
        res.send('Welcome to the protected route, logged in user.');
    }
}

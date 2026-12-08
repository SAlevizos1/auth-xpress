import type { NextFunction, Request, Response } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (req.session?.loggedIn) {
        next();
        return;
    }
    res.status(403).send('Not permitted. Please <a href="/login">log in</a>.');
}

import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { definitionFor } from './registry.js';

// Require these properties to be present (and non-empty) in req.body.
export function bodyValidator(...keys: string[]) {
    return function (_handler: Function, context: ClassMethodDecoratorContext): void {
        definitionFor(context.name).requiredBodyProps.push(...keys);
    };
}

export function bodyValidatorMiddleware(keys: string[]): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.body) {
            res.status(422).send('Invalid request.');
            return;
        }
        for (const key of keys) {
            if (!req.body[key]) {
                res.status(422).send(`Missing property: ${key}`);
                return;
            }
        }
        next();
    };
}

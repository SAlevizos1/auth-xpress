import type { RequestHandler } from 'express';
import { definitionFor } from './registry.js';

// Attach middleware to a route. Stack several @use decorators to add more.
export function use(middleware: RequestHandler) {
    return function (_handler: Function, context: ClassMethodDecoratorContext): void {
        // Stacked decorators apply bottom-up; unshift keeps them in top-down order.
        definitionFor(context.name).middlewares.unshift(middleware);
    };
}

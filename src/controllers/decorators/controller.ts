import { AppRouter } from '../../AppRouter.js';
import { bodyValidatorMiddleware } from './bodyValidator.js';
import { takePending } from './registry.js';

// Class decorator: registers every decorated method on the shared router,
// prefixed with routePrefix.
export function controller(routePrefix: string = '') {
    return function <T extends new () => object>(target: T, _context: ClassDecoratorContext<T>): void {
        const router = AppRouter.getInstance();
        const instance = new target();

        for (const [name, def] of takePending()) {
            if (!def.method || def.path === undefined || !def.handler) {
                throw new Error(
                    `${target.name}.${String(name)} has @use/@bodyValidator but no route decorator (@get, @post, ...).`,
                );
            }
            const middlewares = [...def.middlewares];
            if (def.requiredBodyProps.length > 0) {
                middlewares.push(bodyValidatorMiddleware(def.requiredBodyProps));
            }
            router[def.method](routePrefix + def.path, ...middlewares, def.handler.bind(instance));
        }
    };
}

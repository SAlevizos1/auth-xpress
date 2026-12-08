import { definitionFor, Methods } from './registry.js';

function routeBinder(method: Methods) {
    return function (path: string) {
        return function (handler: Function, context: ClassMethodDecoratorContext): void {
            const def = definitionFor(context.name);
            def.method = method;
            def.path = path;
            def.handler = handler;
        };
    };
}

export const get = routeBinder(Methods.get);
export const post = routeBinder(Methods.post);
export const put = routeBinder(Methods.put);
export const patch = routeBinder(Methods.patch);
export const del = routeBinder(Methods.del);

import type { RequestHandler } from 'express';

export enum Methods {
    get = 'get',
    post = 'post',
    put = 'put',
    patch = 'patch',
    del = 'delete',
}

export interface RouteDefinition {
    method?: Methods;
    path?: string;
    middlewares: RequestHandler[];
    requiredBodyProps: string[];
    handler?: Function;
}

// Standard (TC39) decorators run method decorators first, then the class
// decorator, all while the class is being defined. Method decorators record
// what they know here; @controller drains it. (Node has no Symbol.metadata yet,
// so we can't use context.metadata.)
let pending = new Map<string | symbol, RouteDefinition>();

export function definitionFor(name: string | symbol): RouteDefinition {
    let def = pending.get(name);
    if (!def) {
        def = { middlewares: [], requiredBodyProps: [] };
        pending.set(name, def);
    }
    return def;
}

export function takePending(): Map<string | symbol, RouteDefinition> {
    const defs = pending;
    pending = new Map();
    return defs;
}

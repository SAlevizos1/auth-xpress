# auth-xpress

A small Express + TypeScript login app whose routes are declared with **decorators**:

```ts
@controller()
export class RootController {
    @get('/protected')
    @use(requireAuth)
    getProtected(req: Request, res: Response): void { ... }
}
```

This README explains how the app works, then teaches how the decorators work, step by step.

## Getting started

Requires Node 24+.

```bash
npm install
npm start          # compiles in watch mode and restarts the server on change
```

Then open http://localhost:3000.

| Variable | Default | Purpose |
|---|---|---|
| `APP_USERNAME` | `admin` | Login username |
| `APP_PASSWORD` | `password` | Login password |
| `SESSION_SECRET` | `dev-only-secret-change-me` | Key that signs the session cookie. **Set this outside development.** |

## 1. What the app does

| URL | What happens |
|---|---|
| `GET /` | Says whether you're logged in |
| `GET /login` | Shows a login form |
| `POST /login` | Checks the username and password; if they're right, marks you as logged in |
| `GET /logout` | Logs you out |
| `GET /protected` | Only logged-in users can see it |

## 2. What happens on each request

Think of Express as a conveyor belt. Each request passes through a series of functions, in order:

```
Browser request
   │
   ▼
bodyParser.urlencoded   → turns form data "username=admin&password=x" into req.body
   │
   ▼
cookieSession           → reads the signed "session" cookie into req.session
   │
   ▼
AppRouter               → finds the route that matches the URL and method
   │
   ▼
(route middleware, e.g. requireAuth or the body validator)
   │
   ▼
your controller method  → sends the response
```

Each of these functions is called **middleware**. A middleware has the shape `(req, res, next)`, and it does one of two things:

- calls `next()` to pass the request along the belt, or
- sends a response with `res.send` or `res.redirect`, which stops the belt.

Here is [`src/middlewares/requireAuth.ts`](src/middlewares/requireAuth.ts):

```ts
if (req.session?.loggedIn) { next(); return; }        // let them through
res.status(403).send('Not permitted...');             // stop here
```

**How sessions work here:** `cookie-session` keeps the session *inside the cookie itself*, signed with `SESSION_SECRET` so nobody can tamper with it. When you set `req.session = { loggedIn: true }`, the cookie is written. When you set `req.session = null`, the cookie is cleared. There's no database involved.

## 3. The files

```
src/
├── index.ts                  ← starts the app: middleware, router, listen on port 3000
├── AppRouter.ts              ← one shared Express Router for the whole app
├── middlewares/
│   └── requireAuth.ts        ← the "are you logged in?" gate
└── controllers/
    ├── LoginController.ts    ← /login (GET + POST), /logout
    ├── RootController.ts     ← /, /protected
    └── decorators/
        ├── routes.ts         ← @get, @post, @put, @patch, @del
        ├── use.ts            ← @use(middleware)
        ├── bodyValidator.ts  ← @bodyValidator('field', ...)
        ├── controller.ts     ← @controller(prefix?)
        ├── registry.ts       ← the shared "notepad" the decorators write to
        └── index.ts          ← re-exports everything above
```

Notice that [`src/index.ts`](src/index.ts) never names a single route. It only does this:

```ts
import './controllers/LoginController.js';
import './controllers/RootController.js';
app.use(AppRouter.getInstance());
```

Importing a controller file is enough to register its routes. The rest of this README explains how.

## 4. Decorators

### The core idea

**A decorator is just a function.** TypeScript calls it for you while the class is being defined, which happens before any objects are created and before any request arrives.

```ts
@get('/login')
getLogin(req, res) { ... }
```

Roughly, TypeScript turns that into:

```ts
const decorator = get('/login');          // step 1: call the factory, get a decorator back
decorator(getLogin, { name: 'getLogin', kind: 'method', ... });  // step 2: call the decorator with the method
```

### Decorator factories

`get` is not a decorator itself. It's a **factory**: a function that *returns* a decorator. We need factories so we can pass arguments like `'/login'`. From [`routes.ts`](src/controllers/decorators/routes.ts):

```ts
function routeBinder(method) {              // routeBinder('get') → the get factory
    return function (path) {                // get('/login') → a decorator
        return function (handler, context) {// the decorator itself
            const def = definitionFor(context.name);
            def.method = method;  def.path = path;  def.handler = handler;
        };
    };
}
export const get = routeBinder(Methods.get);
```

That's three levels of functions, and each level "remembers" the arguments of the level above it. This is called a **closure**. Writing `routeBinder` once means `get`, `post`, `put`, `patch` and `del` cost one line each.

### What a decorator receives

A method decorator gets two arguments:

- `handler`: the method itself (the actual function)
- `context`: information about it, such as `context.name` (`'getLogin'`) and `context.kind` (`'method'`)

Notice that these decorators **don't change the method**. They only take notes about it. Decorators can also wrap or replace a method, but taking notes is the most common use.

### Order matters

For this class:

```ts
@controller()
export class RootController {
    @get('/protected')
    @use(requireAuth)
    getProtected(req, res) { ... }
}
```

TypeScript runs the decorators in this order:

1. The **method** decorators, starting with the one **closest to the method**: first `@use(requireAuth)`, then `@get('/protected')`.
2. The **class** decorator, `@controller()`, **last**.

The whole design depends on this order:

- The method decorators write their notes to a shared notepad. That's `pending` in [`registry.ts`](src/controllers/decorators/registry.ts):

  ```
  getProtected → { method: 'get', path: '/protected', middlewares: [requireAuth], handler: fn }
  ```

- `@controller` runs last, reads the notepad, wires up the real routes, and then clears the notepad for the next class. From [`controller.ts`](src/controllers/decorators/controller.ts):

  ```ts
  for (const [name, def] of takePending()) {
      router[def.method](routePrefix + def.path, ...middlewares, def.handler.bind(instance));
  }
  ```

  For `getProtected`, that line amounts to `router.get('/protected', requireAuth, handler)`. That's exactly what you'd write by hand in plain Express.

So a decorator is mostly a nicer way to write the same Express code. The routes sit right next to the code that handles them.

### The other decorators

- **`@use(fn)`** adds middleware to one route. You can stack several, and they run top to bottom.
- **`@bodyValidator('username', 'password')`** doesn't check anything itself. It records the field names, and `@controller` turns that list into a middleware that answers **422** if a field is missing or empty. That's why `postLogin` doesn't need its own `if (!username || !password)` check.
- **`@controller('/auth')`** sets a prefix: with it, `@get('/login')` would become `/auth/login`. Both controllers use `@controller()` with no prefix.

### Why `.bind(instance)`?

`@controller` creates one object from the class (`new target()`), and every handler is bound to it. If a controller method ever uses `this.something`, `this` will point to that object and won't be `undefined`.

## 5. Two settings explained

**Why `"target": "es2024"` in `tsconfig.json`?** There are two kinds of decorators. "Experimental" decorators are the old TypeScript-only version. "Standard" decorators are the official JavaScript proposal, and that's what this project uses. With `target: esnext`, TypeScript leaves the `@` syntax in the compiled JS because it assumes the runtime understands it. Node 24 doesn't, so it crashes. With `es2024`, TypeScript compiles the decorators into ordinary function calls that Node can run.

**Why a shared notepad instead of `context.metadata`?** Standard decorators have a built-in place to share notes called `context.metadata`, but it depends on `Symbol.metadata`, which Node 24 doesn't have yet. The notepad does the same job, and it works because of the guaranteed order: all the method decorators run, then the class decorator.

## 6. Try it yourself

1. Add `@get('/whoami')` to `RootController` and restart. The route appears without touching `index.ts`.
2. Change `LoginController` to `@controller('/auth')`. The form still posts to `/login`, so it now gets a 404. That shows how the prefix changes every route in the class.
3. Write a `@use` middleware that logs `req.method` and `req.url`, and stack it on a route.

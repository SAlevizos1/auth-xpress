import { Router } from 'express';

// Single shared router that every @controller class registers its routes on.
export class AppRouter {
    private static instance: Router | undefined;

    static getInstance(): Router {
        AppRouter.instance ??= Router();
        return AppRouter.instance;
    }
}

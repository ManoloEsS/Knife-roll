import { NextFunction, Request, Response } from 'express'

type AsyncHandler = (_req: Request, _res: Response, _next: NextFunction) => Promise<void>

export function asyncHandler(fn: AsyncHandler) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next)
    }
}

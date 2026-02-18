import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodTypeAny } from 'zod';

export const validate =
    (schema: ZodTypeAny) => (req: Request, res: Response, next: NextFunction) => {
        // safeParse returns a result object rather than throwing
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: 'Invalid request params received',
                data: {},
                error: parsed.error.format(),
            });
        }

        // replace body with parsed data so downstream handlers use correct types
        req.body = parsed.data as any;
        next();
    };

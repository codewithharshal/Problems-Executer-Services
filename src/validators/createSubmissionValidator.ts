import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodSchema } from 'zod/v3';

export const validate =
    (schema: ZodSchema<any>) => (req: Request, res: Response, next: NextFunction) => {
        // safeParse returns a result object rather than throwing
        try {
            schema.parse({
                ...req.body,
            });

            next();
        } catch (error) {
            console.log(error);
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: 'Invalid param recived',
                data: {},
                error: error,
            });
        }
    };

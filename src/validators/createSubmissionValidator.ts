import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';

export const validate =
    (schema: z.ZodType<any>) => (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse({
                ...req.body,
            });

            next();
        } catch (error) {
            error;
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: 'Invalid param recived',
                data: {},
                error: error,
            });
        }
    };

import { z } from 'zod';

export type CreateSubmissionDto = z.infer<typeof createSubmissionZodSchema>;

export const createSubmissionZodSchema = z
    .object({
        userId: z.string().nonempty(),
        problem: z.string().nonempty(),
        code: z.string().nonempty(),
        language: z.string().nonempty(),
    })
    .strict();

import { z } from 'zod';

export const createSubmissionZodSchema = z
    .object({
        userId: z.string().nonempty(),
        problem: z.string().nonempty(),
        code: z.string().nonempty(),
        language: z.string().nonempty(),
    })
    .strict();

export type CreateSubmissionDto = z.infer<typeof createSubmissionZodSchema>;

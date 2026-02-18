import { Request, Response } from 'express';
import { CreateSubmissionDto } from '../dtos/CreateSubmissionDto.js';
import { StatusCodes } from 'http-status-codes';

export function addSubmission(req: Request, res: Response) {
    const submissionDto = req.body as CreateSubmissionDto;
    console.log(submissionDto);

    return res.status(StatusCodes.OK).json({
        success: true,
        error: {},
        message: 'Successfully collecter the submission',
        data: submissionDto,
    });
}

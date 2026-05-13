import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import SubmissionQueueProducer from '../producers/submissionQueueProducer.js';
import { CreateSubmissionDto } from '../dtos/CreateSubmissionDto.js';
import submissionQueue from '../queues/submissionQueue.js';

export async function addSubmission(req: Request, res: Response) {
    const submissionDto = req.body as CreateSubmissionDto;

    const job = await SubmissionQueueProducer(submissionDto);

    return res.status(StatusCodes.ACCEPTED).json({
        success: true,
        error: {},
        message: 'Submission queued successfully',
        data: {
            submissionId: job.id,
        },
    });
}

export async function getSubmissionResult(req: Request, res: Response) {
    const submissionId = req.params.submissionId as string;
    const job = await submissionQueue.getJob(submissionId);

    if (!job) {
        return res.status(StatusCodes.NOT_FOUND).json({
            success: false,
            error: { message: 'Submission not found' },
            data: {},
        });
    }

    const state = await job.getState();

    if (state === 'completed') {
        return res.status(StatusCodes.OK).json({
            success: true,
            error: {},
            message: 'Submission result fetched successfully',
            data: {
                submissionId,
                state,
                result: job.returnvalue,
            },
        });
    }

    return res.status(StatusCodes.OK).json({
        success: true,
        error: {},
        message: 'Submission is still processing',
        data: {
            submissionId,
            state,
        },
    });
}

import express from 'express';
import { addSubmission, getSubmissionResult } from '../../controllers/submissionController.js';
import { createSubmissionZodSchema } from '../../dtos/CreateSubmissionDto.js';
import { validate } from '../../validators/createSubmissionValidator.js';

const submissionRouter = express.Router();

submissionRouter.post('/', validate(createSubmissionZodSchema), addSubmission);
submissionRouter.get('/:submissionId', getSubmissionResult);

export default submissionRouter;

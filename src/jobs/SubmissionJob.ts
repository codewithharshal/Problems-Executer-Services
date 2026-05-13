import { Job } from 'bullmq';
import { IJob } from '../types/bullMqJobDefinition.js';
import { SubmissionPayload } from '../types/submissionPayload.js';
import createExecutor from '../utils/ExecutorFactory.js';

export default class SubmissionJob implements IJob {
    name: string;
    payload: Record<string, unknown>;
    constructor(payload: Record<string, unknown>) {
        this.name = this.constructor.name;
        this.payload = payload;
    }

    handle = async (job?: Job) => {
        if (job) {
            const submission = this.payload as unknown as SubmissionPayload;
            if (!submission) {
                throw new Error('Invalid submission payload');
            }
            const codeLanguage = submission.language;
            const code = submission.code;
            const inputs = submission.inputCase ?? '';
            const strategy = createExecutor(codeLanguage);
            if (strategy != null) {
                const response = await strategy.execute(code, inputs);
                return response;
            } else {
                throw new Error(`No executor found for language: ${codeLanguage}`);
            }
        }
    };

    failed = (job?: Job) => {
        if (job) {
            console.log(job.id);
        }
    };
}

import { Job } from 'bullmq';
import { IJob } from '../types/bullMqJobDefinition.js';
import { SubmissionPayload } from '../types/submissionPayload.js';
import createExecutor from '../utils/ExecutorFactory.js';
import { ExecutionResponse } from '../types/CodeExecutorStrategy.js';

export default class SampleJob implements IJob {
    name: string;
    payload: Record<string, SubmissionPayload>;
    constructor(payload: Record<string, SubmissionPayload>) {
        this.name = this.constructor.name;
        this.payload = payload;
    }

    handle = async (job?: Job) => {
        console.log('Handler of the job called');
        console.log(this.payload);
        if (job) {
            const key = Object.keys(this.payload)[0];
            const submission = this.payload[key];
            if (!submission) {
                throw new Error(`Invalid submission payload for key: ${key}`);
            }
            const codeLanguage = submission.language!;
            const code = submission.code;
            const inputTestCase = submission.inputCase ?? '';
            const outputTestCase = submission.output ?? '';

            const strategy = createExecutor(codeLanguage);
            if (strategy != null) {
                const response: ExecutionResponse = await strategy.execute(
                    code,
                    inputTestCase,
                    outputTestCase
                );
                if (response.status === 'SUCCESS') {
                    console.log('Code executed successfully');
                    console.log(response);
                } else {
                    console.log('Something went wrong with code execution');
                    console.log(response);
                }
            }
        }
    };

    failed = (job?: Job) => {
        console.log('Job Failed');
        if (job) {
            console.log(job.id);
        }
    };
}

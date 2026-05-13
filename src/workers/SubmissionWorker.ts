import { Worker } from 'bullmq';
import redisConfig from '../config/redisConfig.js';
import SubmissionJob from '../jobs/SubmissionJob.js';

export default function SubmissionWorker(queueName: string) {
    new Worker(
        queueName,
        async (job) => {
            if (job.name === 'SubmissionJob') {
                const submissionJobInstance = new SubmissionJob(job.data);
                const result = await submissionJobInstance.handle(job);
                return result;
            }
        },
        {
            connection: redisConfig,
        }
    );
}

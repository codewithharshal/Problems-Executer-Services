import { Job, Worker } from 'bullmq';

import redisConfig from '../config/redisConfig.js';
import SubmissionJob from '../jobs/SubmissionJob.js';

export default function SubmissionWorker(queueName: string) {
    new Worker(
        queueName,
        async (job: Job) => {
            console.log('Sample job worker kicking', job);
            if (job.name === 'SubmissionJob') {
                const submissionJobInstance = new SubmissionJob(job.data);

                submissionJobInstance.handle(job);
                console.log('Calling job handler');

                return true;
            }
        },
        {
            connection: redisConfig,
        }
    );
}

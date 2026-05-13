import submissionQueue from '../queues/submissionQueue.js';

export default async function SubmissionQueueProducer(payload: Record<string, unknown>) {
    const job = await submissionQueue.add('SubmissionJob', payload);
    return job;
}

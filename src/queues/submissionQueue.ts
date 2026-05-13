import { Queue } from 'bullmq';
import redisConfig from '../config/redisConfig.js';

const submissionQueue = new Queue('SubmissionQueue', { connection: redisConfig });

export default submissionQueue;

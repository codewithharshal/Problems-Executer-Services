import { Job } from 'bullmq';
import { IJob } from '../types/bullMqJobDefinition.js';
import { SubmissionPayload } from '../types/submissionPayload.js';
import runCppContainer from '../containers/runCppDockerContainer.js';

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
            console.log(this.payload[key].language);
            if (this.payload[key].language === 'CPP') {
                const response = await runCppContainer(
                    this.payload[key].code,
                    this.payload[key].inputCase
                );
                console.log('Evaluated response is', response);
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

export type SubmissionPayload = {
    submissionId: string;
    code: string;
    language: string;
    testCases?: Array<{ input: string; output: string }>;
    inputCase?: string;
    output?: string;
};

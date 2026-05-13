export default interface CodeExecutorStrategy {
    execute(code: string, inputs: string): Promise<ExecutionResponse>;
}

export type ExecutionResponse = {
    output: string;
    status: string;
};

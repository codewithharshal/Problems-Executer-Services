import CodeExecutorStrategy, { ExecutionResponse } from '../types/CodeExecutorStrategy.js';
import { CPP_IMAGE } from '../utils/constants.js';
import createContainer from './containerFactory.js';
import decodeDockerStream from './dockerHelper.js';
import pullImage from './pullImage.js';

class CppExecutor implements CodeExecutorStrategy {
    async execute(code: string, inputs: string): Promise<ExecutionResponse> {
        const rawLogBuffer: Buffer[] = [];

        await pullImage(CPP_IMAGE);

        const runCommand = `echo '${code.replace(/'/g, `'\\'"`)}' > main.cpp && g++ main.cpp -o main && echo '${inputs.replace(/'/g, `'\\"`)}' | ./main`;
        const cppDockerContainer = await createContainer(CPP_IMAGE, ['/bin/sh', '-c', runCommand]);

        await cppDockerContainer.start();

        const loggerStream = await cppDockerContainer.logs({
            stdout: true,
            stderr: true,
            timestamps: false,
            follow: true,
        });

        loggerStream.on('data', (chunk) => {
            rawLogBuffer.push(chunk);
        });

        try {
            const codeResponse: string = await this.fetchDecodedStream(loggerStream, rawLogBuffer);
            return { output: codeResponse, status: 'COMPLETED' };
        } catch (error) {
            return { output: error as string, status: 'ERROR' };
        } finally {
            await cppDockerContainer.remove();
        }
    }

    fetchDecodedStream(
        loggerStream: NodeJS.ReadableStream,
        rawLogBuffer: Buffer[]
    ): Promise<string> {
        return new Promise((res, rej) => {
            loggerStream.on('end', () => {
                const completeBuffer = Buffer.concat(rawLogBuffer);
                const decodedStream = decodeDockerStream(completeBuffer);
                if (decodedStream.stderr) {
                    rej(decodedStream.stderr);
                } else {
                    res(decodedStream.stdout);
                }
            });
        });
    }
}

export default CppExecutor;

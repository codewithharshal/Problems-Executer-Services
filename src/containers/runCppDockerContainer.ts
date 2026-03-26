import CodeExecutorStrategy, { ExecutionResponse } from '../types/CodeExecutorStrategy.js';
import { CPP_IMAGE } from '../utils/constants.js';
import createContainer from './containerFactory.js';
import decodeDockerStream from './dockerHelper.js';
import pullImage from './pullImage.js';

// async function runCppContainer(code: string, inputTestCase: string) {
//     const rawLogBuffer: Buffer[] = [];

//     console.log('Initialising a new Cpp docker container');
//     await pullImage(CPP_IMAGE);
//     const runCommand = `echo '${code.replace(/'/g, `'\\"`)}' > main.cpp && g++ main.cpp -o main && echo '${inputTestCase.replace(/'/g, `'\\"`)}' | ./main`;
//     console.log(runCommand);
//     const cppDockerContainer = await createContainer(CPP_IMAGE, ['/bin/sh', '-c', runCommand]);

//     // starting container
//     await cppDockerContainer.start();

//     console.log('Started the docker continer');

//     const loggerStream = await cppDockerContainer.logs({
//         stdout: true,
//         stderr: true,
//         timestamps: true,
//         follow: true,
//     });

//     loggerStream.on('data', (chunk) => {
//         rawLogBuffer.push(chunk);
//     });

//     const response = await new Promise((res) => {
//         loggerStream.on('end', () => {
//             console.log(rawLogBuffer);
//             const completeBuffer = Buffer.concat(rawLogBuffer);
//             const decodeStream = decodeDockerStream(completeBuffer);
//             console.log(decodeStream);
//             console.log(decodeStream.stdout);
//             console.log(decodeStream.stderr);
//             res(decodeDockerStream);
//         });
//     });
//     await cppDockerContainer.remove();
//     return response;
// }

// export default runCppContainer;

class CppExecutor implements CodeExecutorStrategy {
    async execute(code: string, inputTestCase: string): Promise<ExecutionResponse> {
        const rawLogBuffer: Buffer[] = [];

        await pullImage(CPP_IMAGE);
        console.log('Initialising a new Cpp docker container');

        const runCommand = `echo '${code.replace(/'/g, `'\\"`)}' > main.cpp && g++ main.cpp -o main && echo '${inputTestCase.replace(/'/g, `'\\"`)}' | ./main`;
        console.log(runCommand);
        const cppDockerContainer = await createContainer(CPP_IMAGE, ['/bin/sh', '-c', runCommand]);

        await cppDockerContainer.start();

        console.log('Started the docker container');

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
                console.log(rawLogBuffer);
                const completeBuffer = Buffer.concat(rawLogBuffer);
                const decodedStream = decodeDockerStream(completeBuffer);
                console.log(decodedStream);
                console.log(decodedStream.stdout);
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

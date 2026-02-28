import DockerStreamOutput from '../types/dockerStreamOutput.js';
import { DOCKER_STREAM_HEADER_SIZE } from '../utils/constants.js';

export default function decodeDockerStream(buffer: Buffer): DockerStreamOutput {
    let offset = 0; // keep track of current posititon in buffer while parsing

    // output store stdout or stderr as string from buffer
    const output: DockerStreamOutput = { stdout: '', stderr: '' };

    // loop until offset reaches end of the buffer
    while (offset < buffer.length) {
        // channel is read from buffer and have value of type of stream
        const typeOfStream = buffer[offset]; // 0 = in, 1 = out, 2 = err

        // this lenght varialbe hold the length of the value
        // we will read this varialbe on an offset of 4 bytes from the start of the chunk
        const lenght = buffer.readUint32BE(offset + 4);

        // as now we have read the header, we can move forward to the valus of the chunk
        offset += DOCKER_STREAM_HEADER_SIZE;

        if (typeOfStream === 1) {
            // stdout
            output.stdout += buffer.toString('utf-8', offset, offset + lenght);
        } else if (typeOfStream === 2) {
            // strerr
            output.stderr += buffer.toString('utf-8', offset, offset + lenght);
        }

        offset += lenght;
    }

    return output;
}

import CppExecutor from '../containers/runCppDockerContainer.js';
import JavaExecutor from '../containers/runJavaDockerContainer.js';
import PythonExecutor from '../containers/runPythonDockerContainer.js';
import CodeExecutorStrategy from '../types/CodeExecutorStrategy.js';

export default function createExecutor(codeLanguage: string): CodeExecutorStrategy | null {
    if (codeLanguage.toLowerCase() === 'python') {
        return new PythonExecutor();
    } else if (codeLanguage.toLocaleLowerCase() === 'cpp') {
        return new CppExecutor();
    } else if (codeLanguage.toLowerCase() === 'java') {
        return new JavaExecutor();
    } else {
        return null;
    }
}

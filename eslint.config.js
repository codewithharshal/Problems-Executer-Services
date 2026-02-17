import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

export default [
    {
        ignores: ['node_modules', 'dist'],
    },
    js.configs.recommended,
    prettierConfig,
    {
        files: ['src/**/*.ts'],
        languageOptions: {
            parser: tsParser,
            globals: {
                process: 'readonly',
                console: 'readonly',
            },
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
            },
        },
        plugins: {
            '@typescript-eslint': tsPlugin,
            prettier: prettierPlugin,
        },
        rules: {
            ...tsPlugin.configs.recommended.rules,
            'prettier/prettier': [
                'error',
                {
                    singleQuote: true,
                    semi: true,
                    endOfLine: 'auto',
                },
            ],
            'no-console': 'off', // specific rule example, adjust as needed or keep defaults
             // Explicitly re-enable or adjust specific rules if needed, 
             // but rely on prettier for formatting
        },
    },
];

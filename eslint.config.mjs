import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';

export default [
    {
        ignores: ['dist/**', 'cli/dist/**', 'node_modules/**', 'templates/**'],
    },
    ...tsPlugin.configs['flat/recommended'].map((config) => ({
        ...config,
        files: ['src/**/*.ts'],
    })),
    {
        files: ['src/**/*.ts'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                ecmaVersion: 2022,
                sourceType: 'module',
            },
        },
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
            'no-control-regex': 'off',
        },
    },
];

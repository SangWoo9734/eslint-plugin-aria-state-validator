const ariaStateValidator = require('./index.js');

module.exports = [
  {
    files: ['**/*.jsx', '**/*.js'],
    plugins: {
      'aria-state-validator': ariaStateValidator
    },
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      parser: require('@babel/eslint-parser'),
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        },
        requireConfigFile: false,
        babelOptions: {
          presets: ['@babel/preset-react']
        }
      }
    },
    rules: {
      'aria-state-validator/state-dependent-aria-validator': 'warn',
      'aria-state-validator/static-aria-validator': 'warn'
    }
  }
];

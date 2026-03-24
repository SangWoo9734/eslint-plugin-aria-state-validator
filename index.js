const stateDependentAriaValidator = require('./lib/rules/state-dependent-aria-validator');
const staticAriaValidator = require('./lib/rules/static-aria-validator');

const plugin = {
  rules: {
    'state-dependent-aria-validator': stateDependentAriaValidator,
    'static-aria-validator': staticAriaValidator
  },
  configs: {
    recommended: {
      plugins: ['aria-state-validator'],
      rules: {
        'aria-state-validator/state-dependent-aria-validator': 'warn',
        'aria-state-validator/static-aria-validator': 'warn'
      }
    },
    strict: {
      plugins: ['aria-state-validator'],
      rules: {
        'aria-state-validator/state-dependent-aria-validator': 'error',
        'aria-state-validator/static-aria-validator': 'error'
      }
    },
    'dynamic-only': {
      plugins: ['aria-state-validator'],
      rules: {
        'aria-state-validator/state-dependent-aria-validator': 'warn'
      }
    },
    'static-only': {
      plugins: ['aria-state-validator'],
      rules: {
        'aria-state-validator/static-aria-validator': 'warn'
      }
    }
  }
};

plugin.configs['flat/recommended'] = [
  {
    plugins: {
      'aria-state-validator': plugin
    },
    rules: {
      'aria-state-validator/state-dependent-aria-validator': 'warn',
      'aria-state-validator/static-aria-validator': 'warn'
    }
  }
];

plugin.configs['flat/strict'] = [
  {
    plugins: {
      'aria-state-validator': plugin
    },
    rules: {
      'aria-state-validator/state-dependent-aria-validator': 'error',
      'aria-state-validator/static-aria-validator': 'error'
    }
  }
];

plugin.configs['flat/dynamic-only'] = [
  {
    plugins: {
      'aria-state-validator': plugin
    },
    rules: {
      'aria-state-validator/state-dependent-aria-validator': 'warn'
    }
  }
];

plugin.configs['flat/static-only'] = [
  {
    plugins: {
      'aria-state-validator': plugin
    },
    rules: {
      'aria-state-validator/static-aria-validator': 'warn'
    }
  }
];

module.exports = plugin;

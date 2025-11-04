# Examples

This directory contains example files demonstrating the plugin's capabilities.

## Running the Examples

### Check for errors:
```bash
npx eslint examples/bad-example.jsx
```

Expected output: 5 warnings (4 auto-fixable)

### Auto-fix errors:
```bash
npx eslint examples/bad-example.jsx --fix
```

Expected output: 1 remaining warning (manual fix required)

### Verify good code:
```bash
npx eslint examples/good-example.jsx
```

Expected output: No warnings

## Example Breakdown

### bad-example.jsx

Demonstrates common ARIA state binding errors:

1. **Boolean Direct Binding** (Auto-fixable)
   - `aria-expanded={isOpen}`
   - Fixed to: `aria-expanded={isOpen ? 'true' : 'false'}`

2. **Static Value with Handler** (Auto-fixable with smart detection!)
   - Element has `onClick={() => setExpanded(!expanded)}` but `aria-expanded="false"` is static
   - Plugin extracts `expanded` variable from handler and auto-fixes to: `aria-expanded={expanded ? 'true' : 'false'}`

3. **Interactive Role with Static ARIA** (Manual fix)
   - `role="tab"` with `aria-selected="true"` (static)
   - Should use dynamic state

4. **Logical Expression** (Auto-fixable)
   - `aria-pressed={isActive && hasPermission}`
   - Fixed to: `aria-pressed={isActive && hasPermission ? 'true' : 'false'}`

5. **Negation** (Auto-fixable)
   - `aria-hidden={!isHidden}`
   - Fixed to: `aria-hidden={isHidden ? 'false' : 'true'}`

### good-example.jsx

Demonstrates correct ARIA state binding patterns:

- Ternary operator for string conversion
- String() function
- toString() method
- Proper inverted boolean handling
- Static ARIA on non-interactive elements (valid)

## Testing Your Own Code

1. Install the plugin in your project:
   ```bash
   npm install --save-dev eslint-plugin-aria-state-validator
   ```

2. Add to your ESLint config (flat config format):
   ```javascript
   import ariaStateValidator from 'eslint-plugin-aria-state-validator';

   export default [
     {
       plugins: {
         'aria-state-validator': ariaStateValidator
       },
       rules: {
         'aria-state-validator/state-dependent-aria-validator': 'warn'
       }
     }
   ];
   ```

3. Run ESLint on your JSX/TSX files:
   ```bash
   npx eslint src/**/*.jsx --fix
   ```

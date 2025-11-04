# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-04

### Added

#### Dynamic State Validation (`state-dependent-aria-validator`)
- **Boolean value direct binding detection**: Catches `aria-expanded={isOpen}` and suggests `aria-expanded={isOpen ? 'true' : 'false'}`
- **Auto-fix support**: Automatically converts Boolean bindings to proper string format
- **Smart state extraction**: Analyzes event handlers to extract state variable names (e.g., `() => setExpanded(!expanded)`) and auto-fixes static ARIA values
- **Static value + interactive handler detection**: Warns when elements with onClick/onChange have hardcoded ARIA state values
- **Role-based validation**: Validates that interactive roles (`button`, `tab`, etc.) use dynamic ARIA states

#### Static ARIA Validation (`static-aria-validator`)
- **Invalid ARIA property detection**: Catches typos in ARIA attribute names
- **Empty value validation**: Ensures required ARIA attributes have non-empty values
- **Boolean value validation**: Validates that boolean ARIA attributes use "true"/"false" strings
- **Enum value validation**: Checks valid values for enum-type ARIA attributes (e.g., `aria-live`, `aria-current`)
- **Conflict detection**: Warns when both `aria-label` and `aria-labelledby` are used
- **Redundant role detection**: Identifies redundant roles on native HTML elements (e.g., `<button role="button">`)

#### Configuration Presets
- `recommended`: Both rules enabled as warnings
- `strict`: Both rules enabled as errors
- `dynamic-only`: Only dynamic state validation
- `static-only`: Only static ARIA validation

#### Documentation
- Comprehensive README in English and Korean
- 40+ test cases covering all validation patterns
- Real-world examples with good/bad patterns
- Usage guide with ESLint Flat Config (v9+) and legacy formats

### Technical Details
- Supports ESLint 8.0.0+
- Requires Node.js 14.0.0+
- Compatible with React/JSX codebases
- Works with both JavaScript and TypeScript (via parser)

### Test Coverage
- 40 passing tests
  - 19 tests for dynamic state validation
  - 21 tests for static ARIA validation
- Auto-fix functionality verified
- Edge cases covered

[1.0.0]: https://github.com/comento/eslint-plugin-aria-state-validator/releases/tag/v1.0.0

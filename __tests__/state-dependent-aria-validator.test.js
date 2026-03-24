/**
 * @fileoverview Tests for state-dependent-aria-validator rule
 * @author eslint-plugin-aria-state-validator
 */

"use strict";

const { RuleTester } = require("eslint");
const rule = require("../lib/rules/state-dependent-aria-validator");

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
    parser: require("@babel/eslint-parser"),
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
      requireConfigFile: false,
      babelOptions: {
        presets: ["@babel/preset-react"],
      },
    },
  },
});

ruleTester.run("state-dependent-aria-validator", rule, {
  valid: [
    {
      code: `<button aria-expanded={isOpen ? 'true' : 'false'}>Toggle</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="tab" aria-selected={selected ? 'true' : 'false'}>Tab</div>`,
      filename: "test.jsx",
    },
    {
      code: `<input type="checkbox" aria-checked={checked ? 'true' : 'false'} />`,
      filename: "test.jsx",
    },
    {
      code: `<button aria-pressed={String(isPressed)}>Toggle</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-hidden={isHidden.toString()}>Content</div>`,
      filename: "test.jsx",
    },
    {
      code: `<button aria-expanded={!isOpen ? 'true' : 'false'}>Toggle</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-label="static label">Content</div>`,
      filename: "test.jsx",
    },
    {
      code: `<button aria-expanded="false">Static Button</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="slider" aria-valuenow={value}>Slider</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="heading" aria-level={level}>Heading</div>`,
      filename: "test.jsx",
    },
    {
      code: `<button aria-expanded={ariaExpanded}>Toggle</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="switch" onClick={toggle} aria-checked={checked ? 'true' : 'false'}>Toggle</div>`,
      filename: "test.jsx",
    },
    {
      code: `<button aria-expanded={isOpen}>Toggle</button>`,
      filename: "test.jsx",
      options: [{ ignorePatterns: ["^\\{isOpen\\}$"] }],
    },
  ],

  invalid: [
    {
      code: `<button aria-expanded={isOpen}>Toggle</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-expanded" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `<button aria-expanded={isOpen ? 'true' : 'false'}>Toggle</button>`,
            },
          ],
        },
      ],
    },
    {
      code: `<div role="tab" aria-selected={selected}>Tab</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-selected" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `<div role="tab" aria-selected={selected ? 'true' : 'false'}>Tab</div>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button aria-pressed={!isPressed}>Toggle</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-pressed" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `<button aria-pressed={isPressed ? 'false' : 'true'}>Toggle</button>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button aria-expanded={foo && bar}>Toggle</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-expanded" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `<button aria-expanded={foo && bar ? 'true' : 'false'}>Toggle</button>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button onClick={handleClick} aria-expanded="false">Toggle</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-expanded", handler: "onClick" },
        },
      ],
    },
    {
      code: `<div onClick={() => setExpanded(!expanded)} aria-expanded="false">Toggle</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-expanded", handler: "onClick" },
          suggestions: [
            {
              messageId: "suggestStateBinding",
              output: `<div onClick={() => setExpanded(!expanded)} aria-expanded={expanded ? 'true' : 'false'}>Toggle</div>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button onClick={toggle} onKeyDown={handleKey} aria-pressed="true">Toggle</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-pressed", handler: "onClick, onKeyDown" },
        },
      ],
    },
    {
      code: `<div role="button" aria-pressed="false">Button</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "button", ariaAttr: "aria-pressed" },
        },
      ],
    },
    {
      code: `<div role="tab" aria-selected="true">Tab</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "tab", ariaAttr: "aria-selected" },
        },
      ],
    },
    {
      code: `<div role="checkbox" aria-checked="false">Checkbox</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "checkbox", ariaAttr: "aria-checked" },
        },
      ],
    },
    {
      code: `<div onClick={() => setExpanded(true)} aria-expanded="false">Toggle</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-expanded", handler: "onClick" },
          suggestions: [
            {
              messageId: "suggestStateBinding",
              output: `<div onClick={() => setExpanded(true)} aria-expanded={expanded ? 'true' : 'false'}>Toggle</div>`,
            },
          ],
        },
      ],
    },
    {
      code: `<div onClick={() => setOpened(prev => !prev)} aria-expanded="false">Toggle</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-expanded", handler: "onClick" },
          suggestions: [
            {
              messageId: "suggestStateBinding",
              output: `<div onClick={() => setOpened(prev => !prev)} aria-expanded={opened ? 'true' : 'false'}>Toggle</div>`,
            },
          ],
        },
      ],
    },
    {
      code: `<div role="slider" aria-valuenow="50">Slider</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "slider", ariaAttr: "aria-valuenow" },
        },
      ],
    },
    {
      code: `<div role="progressbar" aria-valuenow="30">Progress</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "progressbar", ariaAttr: "aria-valuenow" },
        },
      ],
    },
    {
      code: `<div role="switch" onClick={toggle}>Toggle</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingStateBinding",
          data: { role: "switch", ariaAttr: "aria-checked" },
        },
      ],
    },
    {
      code: `<button aria-expanded={ariaExpanded}>Toggle</button>`,
      filename: "test.jsx",
      options: [{ strictBooleanInference: false }],
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-expanded" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `<button aria-expanded={ariaExpanded ? 'true' : 'false'}>Toggle</button>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button onPointerDown={toggle} aria-expanded="false">Toggle</button>`,
      filename: "test.jsx",
      options: [{ interactiveHandlers: ["onPointerDown"] }],
      errors: [
        {
          messageId: "staticValueWithHandler",
          data: { ariaAttr: "aria-expanded", handler: "onPointerDown" },
        },
      ],
    },
  ],
});

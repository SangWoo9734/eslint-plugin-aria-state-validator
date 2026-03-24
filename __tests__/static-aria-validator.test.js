/**
 * @fileoverview Tests for static-aria-validator rule
 * @author eslint-plugin-aria-state-validator
 */

"use strict";

const { RuleTester } = require("eslint");
const rule = require("../lib/rules/static-aria-validator");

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

ruleTester.run("static-aria-validator", rule, {
  valid: [
    {
      code: `<button aria-label="Close">X</button>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-labelledby="header-id">Content</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-hidden="true">Hidden content</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-hidden="false">Visible content</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-live="polite">Live region</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-current="page">Current page</div>`,
      filename: "test.jsx",
    },
    {
      code: `<input type="text" aria-required="true" />`,
      filename: "test.jsx",
    },
    {
      code: `<div role="navigation">Nav</div>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="button" aria-pressed="false">Custom button</div>`,
      filename: "test.jsx",
    },
    {
      code: `<a role="button" href="#">Link as button</a>`,
      filename: "test.jsx",
    },
    {
      code: `<div aria-label={dynamicLabel}>Dynamic</div>`,
      filename: "test.jsx",
    },
    {
      code: `<h2 role="heading" aria-level="2">Title</h2>`,
      filename: "test.jsx",
    },
    {
      code: `<div role="switch" aria-checked="true" aria-expanded="false">Toggle</div>`,
      filename: "test.jsx",
    },
  ],

  invalid: [
    {
      code: `<button aria-labell="Close">X</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "ariaTypo",
          data: { prop: "aria-labell", correct: "aria-label" },
        },
      ],
      output: `<button aria-label="Close">X</button>`,
    },
    {
      code: `<div aria-label="">Empty label</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "emptyAriaValue",
          data: { prop: "aria-label" },
        },
      ],
    },
    {
      code: `<div aria-hidden="yes">Content</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "invalidBooleanValue",
          data: { prop: "aria-hidden", value: "yes" },
        },
      ],
      output: `<div aria-hidden="true">Content</div>`,
    },
    {
      code: `<div aria-live="loud">Live region</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "invalidEnumValue",
          data: {
            prop: "aria-live",
            value: "loud",
            validValues: "off, polite, assertive",
          },
        },
      ],
    },
    {
      code: `<div aria-current="active">Current</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "invalidEnumValue",
          data: {
            prop: "aria-current",
            value: "active",
            validValues: "page, step, location, date, time, true, false",
          },
        },
      ],
    },
    {
      code: `<div aria-label="Label" aria-labelledby="id">Conflict</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "ariaLabelWithLabelledBy",
        },
      ],
      output: `<div  aria-labelledby="id">Conflict</div>`,
    },
    {
      code: `<div role="switch">Toggle</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingRequiredAria",
          data: { role: "switch", missing: "aria-checked" },
        },
      ],
    },
    {
      code: `<img role="img" aria-expanded="true" src="test.png" />`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "disallowedAriaForRole",
          data: { prop: "aria-expanded", role: "img" },
        },
      ],
    },
    {
      code: `<button role="button">Redundant</button>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "redundantRole",
          data: { role: "button", element: "button" },
        },
      ],
      output: `<button>Redundant</button>`,
    },
    {
      code: `<nav role="navigation">Redundant nav</nav>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "redundantRole",
          data: { role: "navigation", element: "nav" },
        },
      ],
      output: `<nav>Redundant nav</nav>`,
    },
    {
      code: `<a href="#" role="link">Redundant link</a>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "redundantRole",
          data: { role: "link", element: "a" },
        },
      ],
      output: `<a href="#">Redundant link</a>`,
    },
    {
      code: `<div aria-disabled="1">Disabled</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "invalidBooleanValue",
          data: { prop: "aria-disabled", value: "1" },
        },
      ],
      output: `<div aria-disabled="true">Disabled</div>`,
    },
    {
      code: `<h2 role="heading" aria-level="2" aria-expanded="true">Title</h2>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "disallowedAriaForRole",
          data: { prop: "aria-expanded", role: "heading" },
        },
      ],
    },
    {
      code: `<div role="scrollbar" aria-valuenow="10">Scroll</div>`,
      filename: "test.jsx",
      errors: [
        {
          messageId: "missingRequiredAria",
          data: { role: "scrollbar", missing: "aria-controls" },
        },
      ],
    },
  ],
});

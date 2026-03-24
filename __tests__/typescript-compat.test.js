/**
 * @fileoverview TypeScript compatibility tests for rules
 */

"use strict";

const { RuleTester } = require("eslint");
const tsParser = require("@typescript-eslint/parser");
const stateRule = require("../lib/rules/state-dependent-aria-validator");
const staticRule = require("../lib/rules/static-aria-validator");

const tsRuleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
    parser: tsParser,
    parserOptions: {
      ecmaFeatures: { jsx: true },
    },
  },
});

tsRuleTester.run("state-dependent-aria-validator (tsx)", stateRule, {
  valid: [
    {
      filename: "test.tsx",
      code: `
        type Props = { open: boolean };
        export function DialogToggle({ open }: Props) {
          return <button aria-expanded={open ? 'true' : 'false'}>Toggle</button>;
        }
      `,
    },
  ],
  invalid: [
    {
      filename: "test.tsx",
      code: `
        type Props = { open: boolean };
        export function DialogToggle({ open }: Props) {
          return <button aria-expanded={open}>Toggle</button>;
        }
      `,
      errors: [
        {
          messageId: "booleanBinding",
          data: { ariaAttr: "aria-expanded" },
          suggestions: [
            {
              messageId: "suggestStringConversion",
              output: `
        type Props = { open: boolean };
        export function DialogToggle({ open }: Props) {
          return <button aria-expanded={open ? 'true' : 'false'}>Toggle</button>;
        }
      `,
            },
          ],
        },
      ],
    },
  ],
});

tsRuleTester.run("static-aria-validator (tsx)", staticRule, {
  valid: [
    {
      filename: "test.tsx",
      code: `
        interface Props { label: string }
        export function IconButton({ label }: Props) {
          return <button aria-label={label}>X</button>;
        }
      `,
    },
  ],
  invalid: [
    {
      filename: "test.tsx",
      code: `
        export function Header() {
          return <h2 role="heading" aria-expanded="true">Title</h2>;
        }
      `,
      errors: [
        { messageId: "missingRequiredAria", data: { role: "heading", missing: "aria-level" } },
        { messageId: "disallowedAriaForRole", data: { prop: "aria-expanded", role: "heading" } },
      ],
    },
  ],
});

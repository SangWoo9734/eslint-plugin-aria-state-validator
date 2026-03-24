/**
 * @fileoverview ESLint rule to validate static ARIA attributes
 * @author eslint-plugin-aria-state-validator
 */

"use strict";

const { roles: ARIA_ROLES } = require("aria-query");

// Valid ARIA properties according to ARIA 1.2 spec
const VALID_ARIA_PROPS = new Set([
  // Widget attributes
  "aria-autocomplete",
  "aria-checked",
  "aria-disabled",
  "aria-errormessage",
  "aria-expanded",
  "aria-haspopup",
  "aria-hidden",
  "aria-invalid",
  "aria-label",
  "aria-level",
  "aria-modal",
  "aria-multiline",
  "aria-multiselectable",
  "aria-orientation",
  "aria-placeholder",
  "aria-pressed",
  "aria-readonly",
  "aria-required",
  "aria-selected",
  "aria-sort",
  "aria-valuemax",
  "aria-valuemin",
  "aria-valuenow",
  "aria-valuetext",
  // Live region attributes
  "aria-atomic",
  "aria-busy",
  "aria-live",
  "aria-relevant",
  // Drag-and-drop attributes
  "aria-dropeffect",
  "aria-grabbed",
  // Relationship attributes
  "aria-activedescendant",
  "aria-colcount",
  "aria-colindex",
  "aria-colspan",
  "aria-controls",
  "aria-describedby",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
  "aria-labelledby",
  "aria-owns",
  "aria-posinset",
  "aria-rowcount",
  "aria-rowindex",
  "aria-rowspan",
  "aria-setsize",
  // Additional ARIA 1.2 attributes
  "aria-current",
  "aria-keyshortcuts",
  "aria-roledescription",
]);

// ARIA attributes that require non-empty values
const REQUIRES_VALUE = new Set([
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
  "aria-owns",
  "aria-activedescendant",
  "aria-errormessage",
  "aria-details",
  "aria-flowto",
]);

// Common ARIA typos and their correct versions
const ARIA_TYPOS = {
  "aria-labell": "aria-label",
  "aria-hidde": "aria-hidden",
  "aria-expect": "aria-expanded",
  "aria-describeb": "aria-describedby",
  "aria-control": "aria-controls",
  "aria-check": "aria-checked",
};

// Fallback role definitions when aria-query data is unavailable for a role.
const ROLE_DEFINITIONS = {
  checkbox: {
    required: ["aria-checked"],
    allowed: ["aria-readonly", "aria-disabled"],
  },
  radio: {
    required: ["aria-checked"],
    allowed: ["aria-disabled"],
  },
  combobox: {
    required: ["aria-controls", "aria-expanded"],
    allowed: ["aria-haspopup", "aria-autocomplete", "aria-required"],
  },
  tab: {
    required: ["aria-selected"],
    allowed: ["aria-disabled"],
  },
  slider: {
    required: ["aria-valuenow"],
    allowed: ["aria-valuemin", "aria-valuemax", "aria-orientation", "aria-readonly"],
  },
  switch: {
    required: ["aria-checked"],
    allowed: ["aria-readonly", "aria-disabled"],
  },
  scrollbar: {
    required: ["aria-valuenow", "aria-valuemin", "aria-valuemax", "aria-orientation"],
    allowed: ["aria-controls"],
  },
  heading: {
    required: ["aria-level"],
    allowed: [],
  },
  img: {
    required: [],
    allowed: ["aria-label", "aria-labelledby"],
  },
};

// Valid values for boolean-like ARIA attributes
const BOOLEAN_ARIA_VALUES = new Set(["true", "false"]);

// ARIA attributes with specific allowed values
const ARIA_ENUM_VALUES = {
  "aria-autocomplete": new Set(["none", "inline", "list", "both"]),
  "aria-current": new Set([
    "page",
    "step",
    "location",
    "date",
    "time",
    "true",
    "false",
  ]),
  "aria-dropeffect": new Set([
    "none",
    "copy",
    "execute",
    "link",
    "move",
    "popup",
  ]),
  "aria-haspopup": new Set([
    "false",
    "true",
    "menu",
    "listbox",
    "tree",
    "grid",
    "dialog",
  ]),
  "aria-invalid": new Set(["false", "true", "grammar", "spelling"]),
  "aria-live": new Set(["off", "polite", "assertive"]),
  "aria-orientation": new Set(["horizontal", "vertical", "undefined"]),
  "aria-relevant": new Set([
    "additions",
    "removals",
    "text",
    "all",
    "additions text",
  ]),
  "aria-sort": new Set(["none", "ascending", "descending", "other"]),
};

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Validate static ARIA attributes for correctness",
      category: "Accessibility",
      recommended: true,
      url: "https://github.com/comento/eslint-plugin-aria-state-validator",
    },
    fixable: "code",
    schema: [],
    messages: {
      invalidAriaProp:
        'Invalid ARIA attribute "{{prop}}". Check spelling or consult ARIA specification.',
      emptyAriaValue:
        'ARIA attribute "{{prop}}" requires a non-empty value.',
      invalidBooleanValue:
        'ARIA attribute "{{prop}}" must be "true" or "false", got "{{value}}".',
      invalidEnumValue:
        'ARIA attribute "{{prop}}" has invalid value "{{value}}". Expected one of: {{validValues}}.',
      ariaLabelWithLabelledBy:
        "Do not use both aria-label and aria-labelledby. aria-labelledby takes precedence.",
      redundantRole:
        'Redundant role "{{role}}" on <{{element}}>. Native HTML semantics already convey this role.',
      missingRequiredAria:
        'Role "{{role}}" requires the following ARIA attributes: {{missing}}.',
      disallowedAriaForRole:
        'ARIA attribute "{{prop}}" is not recommended for role "{{role}}".',
      ariaTypo:
        'Invalid ARIA attribute "{{prop}}". Did you mean "{{correct}}"?',
    },
  },

  create(context) {
    const sourceCode = context.getSourceCode();
    // Elements with implicit roles
    const IMPLICIT_ROLES = {
      a: "link", // when href present
      button: "button",
      nav: "navigation",
      main: "main",
      header: "banner",
      footer: "contentinfo",
      aside: "complementary",
      section: "region",
      form: "form",
      article: "article",
      input: {
        checkbox: "checkbox",
        radio: "radio",
        button: "button",
        range: "slider",
      },
    };

    function getAttributeValue(attr) {
      if (!attr || !attr.value) return null;

      if (attr.value.type === "Literal") {
        return attr.value.value;
      }

      if (attr.value.type === "JSXExpressionContainer") {
        const expr = attr.value.expression;
        if (expr.type === "Literal") {
          return expr.value;
        }
        if (
          expr.type === "TemplateLiteral" &&
          expr.expressions.length === 0 &&
          expr.quasis.length === 1
        ) {
          return expr.quasis[0].value.cooked;
        }
      }

      return null; // Dynamic value, can't validate statically
    }

    function checkRedundantRole(node) {
      const elementName = node.name.name;
      const roleAttr = node.attributes.find(
        (attr) => attr.type === "JSXAttribute" && attr.name.name === "role"
      );

      if (!roleAttr) return;

      const roleValue = getAttributeValue(roleAttr);
      if (!roleValue) return;

      let implicitRole = IMPLICIT_ROLES[elementName];

      // Special case for input elements
      if (elementName === "input") {
        const typeAttr = node.attributes.find(
          (attr) => attr.type === "JSXAttribute" && attr.name.name === "type"
        );
        const typeValue = getAttributeValue(typeAttr);
        if (typeValue && IMPLICIT_ROLES.input[typeValue]) {
          implicitRole = IMPLICIT_ROLES.input[typeValue];
        }
      }

      // Special case for 'a' element - only has implicit role if href present
      if (elementName === "a") {
        const hasHref = node.attributes.some(
          (attr) => attr.type === "JSXAttribute" && attr.name.name === "href"
        );
        if (!hasHref) {
          implicitRole = null;
        }
      }

      if (implicitRole === roleValue) {
        context.report({
          node: roleAttr,
          messageId: "redundantRole",
          data: {
            role: roleValue,
            element: elementName,
          },
          fix(fixer) {
            const [start, end] = roleAttr.range;
            const removeStart =
              start > 0 && sourceCode.text[start - 1] === " " ? start - 1 : start;
            return fixer.removeRange([removeStart, end]);
          },
        });
      }
    }

    function getRoleSpec(roleValue) {
      if (!roleValue) return null;

      const ariaRole = ARIA_ROLES.get(roleValue);
      if (ariaRole) {
        return {
          required: Object.keys(ariaRole.requiredProps || {}),
          allowedSet: new Set(Object.keys(ariaRole.props || {})),
        };
      }

      if (ROLE_DEFINITIONS[roleValue]) {
        const fallback = ROLE_DEFINITIONS[roleValue];
        return {
          required: fallback.required,
          allowedSet: new Set([...fallback.required, ...fallback.allowed]),
        };
      }

      return null;
    }

    return {
      JSXOpeningElement(node) {
        const attributes = node.attributes || [];
        const elementName = node.name.name;

        // Check for redundant roles
        checkRedundantRole(node);

        const roleAttr = attributes.find(
          (attr) => attr.type === "JSXAttribute" && attr.name.name === "role"
        );
        const roleValue = getAttributeValue(roleAttr);
        const roleSpec = getRoleSpec(roleValue);

        // Required ARIA attributes for role
        if (roleValue && roleSpec) {
          const required = roleSpec.required;
          const present = attributes
            .filter((attr) => attr.type === "JSXAttribute" && attr.name.name.startsWith("aria-"))
            .map((attr) => attr.name.name);
          
          const missing = required.filter((req) => !present.includes(req));
          if (missing.length > 0) {
            context.report({
              node: roleAttr || node.name,
              messageId: "missingRequiredAria",
              data: {
                role: roleValue,
                missing: missing.join(", "),
              },
            });
          }
        }

        // Check for conflicting aria-label and aria-labelledby
        const hasAriaLabel = attributes.some(
          (attr) =>
            attr.type === "JSXAttribute" && attr.name.name === "aria-label"
        );
        const hasAriaLabelledBy = attributes.some(
          (attr) =>
            attr.type === "JSXAttribute" && attr.name.name === "aria-labelledby"
        );

        if (hasAriaLabel && hasAriaLabelledBy) {
          const ariaLabelAttr = attributes.find(
            (attr) =>
              attr.type === "JSXAttribute" && attr.name.name === "aria-label"
          );
          context.report({
            node: ariaLabelAttr,
            messageId: "ariaLabelWithLabelledBy",
            fix(fixer) {
              return fixer.remove(ariaLabelAttr);
            }
          });
        }

        // Validate ARIA attributes
        attributes.forEach((attr) => {
          if (attr.type !== "JSXAttribute") return;

          const attrName = attr.name.name;

          // Check for typos in aria- attributes
          if (attrName.startsWith("aria-") && !VALID_ARIA_PROPS.has(attrName)) {
            const correct = ARIA_TYPOS[attrName];
            if (correct) {
              context.report({
                node: attr.name,
                messageId: "ariaTypo",
                data: { prop: attrName, correct: correct },
                fix(fixer) {
                  return fixer.replaceText(attr.name, correct);
                }
              });
              return;
            }
          }

          // Only check aria-* attributes
          if (!attrName.startsWith("aria-")) return;

          // Check if it's a valid ARIA property
          if (!VALID_ARIA_PROPS.has(attrName)) {
            context.report({
              node: attr,
              messageId: "invalidAriaProp",
              data: { prop: attrName },
            });
            return;
          }

          // Check role-attribute compatibility from aria-query role props.
          if (roleValue && roleSpec && roleSpec.allowedSet.size > 0 && !roleSpec.allowedSet.has(attrName)) {
            context.report({
              node: attr,
              messageId: "disallowedAriaForRole",
              data: { prop: attrName, role: roleValue },
            });
            return;
          }

          const value = getAttributeValue(attr);

          // Can't validate dynamic values
          if (value === null) return;

          // Check for empty values on attributes that require them
          if (
            REQUIRES_VALUE.has(attrName) &&
            (value === "" || value === null || value === undefined)
          ) {
            context.report({
              node: attr,
              messageId: "emptyAriaValue",
              data: { prop: attrName },
            });
            return;
          }

          // Check boolean-like attributes
          if (
            attrName.startsWith("aria-") &&
            !ARIA_ENUM_VALUES[attrName] &&
            typeof value === "string"
          ) {
            // Special handling for attributes that accept only true/false
            const booleanAttrs = [
              "aria-atomic",
              "aria-busy",
              "aria-disabled",
              "aria-hidden",
              "aria-modal",
              "aria-multiline",
              "aria-multiselectable",
              "aria-readonly",
              "aria-required",
            ];

            if (
              booleanAttrs.includes(attrName) &&
              !BOOLEAN_ARIA_VALUES.has(value)
            ) {
              context.report({
                node: attr,
                messageId: "invalidBooleanValue",
                data: { prop: attrName, value: String(value) },
                fix(fixer) {
                  if (value === "yes" || value === "1") return fixer.replaceText(attr.value, '"true"');
                  if (value === "no" || value === "0") return fixer.replaceText(attr.value, '"false"');
                  return null;
                }
              });
              return;
            }
          }

          // Check enum values
          if (ARIA_ENUM_VALUES[attrName]) {
            const validValues = ARIA_ENUM_VALUES[attrName];
            if (typeof value === "string" && !validValues.has(value)) {
              context.report({
                node: attr,
                messageId: "invalidEnumValue",
                data: {
                  prop: attrName,
                  value: value,
                  validValues: Array.from(validValues).join(", "),
                },
              });
            }
          }
        });
      },
    };
  },
};

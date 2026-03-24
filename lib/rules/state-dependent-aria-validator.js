/**
 * @fileoverview ESLint rule to validate that ARIA state attributes are properly bound to component state
 * @author eslint-plugin-aria-state-validator
 */

"use strict";

const DYNAMIC_ARIA_ATTRIBUTES = {
  "aria-expanded": {
    requiresState: true,
    validValues: ["true", "false"],
    description: "Toggle button or expandable element",
  },
  "aria-selected": {
    requiresState: true,
    validValues: ["true", "false"],
    description: "Tab or Option selectable element",
  },
  "aria-checked": {
    requiresState: true,
    validValues: ["true", "false", "mixed"],
    description: "Checkbox or Radio button",
  },
  "aria-pressed": {
    requiresState: true,
    validValues: ["true", "false", "mixed"],
    description: "Toggle button",
  },
  "aria-hidden": {
    requiresState: true,
    validValues: ["true", "false"],
    description: "Dynamically shown or hidden element",
  },
  "aria-disabled": {
    requiresState: true,
    validValues: ["true", "false"],
    description: "Dynamically enabled/disabled element",
  },
  "aria-modal": {
    requiresState: true,
    validValues: ["true", "false"],
    description: "Dialog or Modal",
  },
  "aria-current": {
    requiresState: true,
    validValues: ["page", "step", "location", "date", "time", "true", "false"],
    description: "Current active item indicator",
  },
  "aria-valuenow": {
    requiresState: true,
    description: "Current value for range widgets",
  },
  "aria-valuemin": {
    requiresState: true,
    description: "Minimum value for range widgets",
  },
  "aria-valuemax": {
    requiresState: true,
    description: "Maximum value for range widgets",
  },
  "aria-level": {
    requiresState: true,
    description: "Hierarchical level of an element",
  },
  "aria-posinset": {
    requiresState: true,
    description: "Position of an element in a set",
  },
  "aria-setsize": {
    requiresState: true,
    description: "Total size of a set",
  },
};

const INTERACTIVE_ROLES = [
  "button",
  "tab",
  "checkbox",
  "radio",
  "switch",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "treeitem",
  "dialog",
  "alertdialog",
  "slider",
  "progressbar",
  "scrollbar",
  "spinbutton",
  "tree",
  "grid",
  "listbox",
];

const ROLE_REQUIRED_DYNAMIC_ARIA = {
  switch: "aria-checked",
  checkbox: "aria-checked",
  radio: "aria-checked",
  menuitemcheckbox: "aria-checked",
  menuitemradio: "aria-checked",
  tab: "aria-selected",
  option: "aria-selected",
  treeitem: "aria-selected",
  slider: "aria-valuenow",
  progressbar: "aria-valuenow",
  scrollbar: "aria-valuenow",
  spinbutton: "aria-valuenow",
};

const DEFAULT_INTERACTIVE_HANDLERS = [
  "onClick",
  "onKeyDown",
  "onKeyPress",
  "onChange",
  "onToggle",
];

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Validate that ARIA state attributes are properly bound to component state",
      category: "Accessibility",
      recommended: true,
      url: "https://github.com/comento/eslint-plugin-aria-state-validator",
    },
    hasSuggestions: true,
    schema: [
      {
        type: "object",
        properties: {
          interactiveHandlers: {
            type: "array",
            items: { type: "string" },
          },
          strictBooleanInference: {
            type: "boolean",
          },
          ignorePatterns: {
            type: "array",
            items: { type: "string" },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      booleanBinding:
        'ARIA attribute "{{ariaAttr}}" should not directly bind Boolean values. Convert to string.',
      staticValueWithHandler:
        'Element with interactive handler ({{handler}}) has static "{{ariaAttr}}" attribute. Should be bound to dynamic state.',
      missingStateBinding:
        'Element with role="{{role}}" should have "{{ariaAttr}}" attribute bound to dynamic state.',
      invalidStaticValue:
        'Static value "{{value}}" for "{{ariaAttr}}" should be managed with dynamic state.',
      suggestStringConversion:
        'Convert "{{ariaAttr}}" binding to explicit string ("true"/"false") conversion.',
      suggestStateBinding:
        'Replace static "{{ariaAttr}}" value with inferred state binding.',
    },
  },

  create(context) {
    const sourceCode = context.getSourceCode();
    const options = context.options[0] || {};
    const strictBooleanInference = options.strictBooleanInference !== false;
    const interactiveHandlers =
      Array.isArray(options.interactiveHandlers) &&
      options.interactiveHandlers.length > 0
        ? options.interactiveHandlers
        : DEFAULT_INTERACTIVE_HANDLERS;
    const ignoreRegexes = Array.isArray(options.ignorePatterns)
      ? options.ignorePatterns
          .map((pattern) => {
            try {
              return new RegExp(pattern);
            } catch {
              return null;
            }
          })
          .filter(Boolean)
      : [];

    function matchesIgnorePattern(text) {
      if (!text || ignoreRegexes.length === 0) return false;
      return ignoreRegexes.some((regex) => regex.test(text));
    }

    function getVariableFromScope(identifierNode) {
      if (!identifierNode || identifierNode.type !== "Identifier") return null;
      if (!sourceCode.getScope) return null;

      const scope = sourceCode.getScope(identifierNode);
      let currentScope = scope;

      while (currentScope) {
        if (currentScope.set && currentScope.set.has(identifierNode.name)) {
          return currentScope.set.get(identifierNode.name);
        }
        currentScope = currentScope.upper;
      }

      return null;
    }

    function isBooleanishExpression(expr) {
      if (!expr) return false;

      if (expr.type === "Literal" && typeof expr.value === "boolean") {
        return true;
      }

      if (
        expr.type === "UnaryExpression" &&
        (expr.operator === "!" || expr.operator === "!!")
      ) {
        return true;
      }

      if (
        expr.type === "BinaryExpression" &&
        ["==", "===", "!=", "!==", "<", "<=", ">", ">="].includes(expr.operator)
      ) {
        return true;
      }

      if (expr.type === "LogicalExpression") {
        return true;
      }

      if (
        expr.type === "CallExpression" &&
        expr.callee.type === "Identifier" &&
        expr.callee.name === "Boolean"
      ) {
        return true;
      }

      if (expr.type === "ConditionalExpression") {
        return (
          isBooleanishExpression(expr.consequent) &&
          isBooleanishExpression(expr.alternate)
        );
      }

      return false;
    }

    function isIdentifierFromBooleanState(variable, identifierName) {
      if (!variable || !Array.isArray(variable.defs)) return false;

      return variable.defs.some((def) => {
        const declarator = def.node;
        if (!declarator || declarator.type !== "VariableDeclarator") return false;

        if (
          declarator.id &&
          declarator.id.type === "ArrayPattern" &&
          declarator.init &&
          declarator.init.type === "CallExpression" &&
          declarator.init.callee &&
          declarator.init.callee.type === "Identifier" &&
          declarator.init.callee.name === "useState"
        ) {
          const hasIdentifier = declarator.id.elements.some(
            (element) =>
              element &&
              element.type === "Identifier" &&
              element.name === identifierName
          );
          if (!hasIdentifier) return false;

          const firstArg = declarator.init.arguments[0];
          return Boolean(
            firstArg &&
              ((firstArg.type === "Literal" &&
                typeof firstArg.value === "boolean") ||
                isBooleanishExpression(firstArg))
          );
        }

        return Boolean(
          declarator.id &&
            declarator.id.type === "Identifier" &&
            declarator.id.name === identifierName &&
            isBooleanishExpression(declarator.init)
        );
      });
    }

    function hasBooleanLikeName(name) {
      if (!name) return false;

      const strictBooleanPatterns = [
        /^(is|has|can|should|did|will|was|were)[A-Z_]/,
        /^(open|opened|expanded|selected|checked|pressed|hidden|disabled|active|visible|loading|mounted)$/i,
      ];

      return strictBooleanPatterns.some((pattern) => pattern.test(name));
    }

    function isStaticValue(node) {
      if (!node) return false;

      if (node.type === "JSXExpressionContainer") {
        const expression = node.expression;

        if (expression.type === "Literal") {
          return true;
        }

        if (
          expression.type === "TemplateLiteral" &&
          expression.expressions.length === 0
        ) {
          return true;
        }

        return false;
      }

      if (node.type === "Literal") {
        return true;
      }

      return false;
    }

    function isBooleanIdentifier(node) {
      if (!node || node.type !== "JSXExpressionContainer") {
        return false;
      }

      const expression = node.expression;

      if (expression.type === "Identifier") {
        if (matchesIgnorePattern(expression.name)) {
          return false;
        }
        if (!strictBooleanInference) {
          return true;
        }
        const variable = getVariableFromScope(expression);
        return (
          hasBooleanLikeName(expression.name) ||
          isIdentifierFromBooleanState(variable, expression.name)
        );
      }

      if (expression.type === "LogicalExpression") {
        return true;
      }

      if (
        expression.type === "UnaryExpression" &&
        expression.operator === "!"
      ) {
        return true;
      }

      return false;
    }

    function hasProperStringConversion(node) {
      if (!node || node.type !== "JSXExpressionContainer") {
        return false;
      }

      const expression = node.expression;

      if (expression.type === "ConditionalExpression") {
        const consequent = expression.consequent;
        const alternate = expression.alternate;

        if (
          consequent.type === "Literal" &&
          typeof consequent.value === "string" &&
          alternate.type === "Literal" &&
          typeof alternate.value === "string"
        ) {
          return true;
        }
      }

      if (
        expression.type === "CallExpression" &&
        expression.callee.type === "Identifier" &&
        expression.callee.name === "String"
      ) {
        return true;
      }

      if (
        expression.type === "CallExpression" &&
        expression.callee.type === "MemberExpression" &&
        expression.callee.property.name === "toString"
      ) {
        return true;
      }

      return false;
    }

    function hasInteractiveHandler(attributes) {
      return attributes.some((attr) => {
        if (attr.type !== "JSXAttribute") return false;
        const name = attr.name.name;
        return interactiveHandlers.includes(name);
      });
    }

    function getRoleValue(attributes) {
      const roleAttr = attributes.find(
        (attr) => attr.type === "JSXAttribute" && attr.name.name === "role"
      );

      if (!roleAttr || !roleAttr.value) return null;

      if (roleAttr.value.type === "Literal") {
        return roleAttr.value.value;
      }

      if (
        roleAttr.value.type === "JSXExpressionContainer" &&
        roleAttr.value.expression.type === "Literal"
      ) {
        return roleAttr.value.expression.value;
      }

      return null;
    }

    function extractStateVariableFromHandler(handlerAttr) {
      if (!handlerAttr || !handlerAttr.value) return null;

      if (handlerAttr.value.type !== "JSXExpressionContainer") return null;

      const expression = handlerAttr.value.expression;

      // Direct call or arrow function/function expression
      let functionBody = null;
      if (
        expression.type === "ArrowFunctionExpression" ||
        expression.type === "FunctionExpression"
      ) {
        functionBody = expression.body;
      }

      if (!functionBody) return null;

      // Find setState calls in the body
      let stateVariable = null;

      const checkCallExpression = (callExpr) => {
        if (callExpr.type !== "CallExpression") return null;
        
        // Simple case: setX(!x), setX(true), setX(false)
        if (callExpr.arguments.length > 0) {
          const arg = callExpr.arguments[0];
          
          // Pattern: !x
          if (arg.type === "UnaryExpression" && arg.operator === "!") {
            if (arg.argument.type === "Identifier") {
              return arg.argument.name;
            }
          }
          
          // Pattern: boolean literal (true/false)
          if (arg.type === "Literal" && typeof arg.value === "boolean") {
            // We can't easily know which state it's setting from just 'true', 
            // but we can look at the setter name if it follows 'setX' pattern
            const callee = callExpr.callee;
            if (callee.type === "Identifier" && callee.name.startsWith("set")) {
              const varName = callee.name.slice(3);
              return varName.charAt(0).toLowerCase() + varName.slice(1);
            }
          }

          // Pattern: prev => !prev (functional update)
          if (arg.type === "ArrowFunctionExpression" && arg.body.type === "UnaryExpression" && arg.body.operator === "!") {
             const callee = callExpr.callee;
             if (callee.type === "Identifier" && callee.name.startsWith("set")) {
              const varName = callee.name.slice(3);
              return varName.charAt(0).toLowerCase() + varName.slice(1);
            }
          }
        }
        return null;
      };

      // Simple case: () => setX(!x)
      if (functionBody.type === "CallExpression") {
        stateVariable = checkCallExpression(functionBody);
      }

      // Block statement case: () => { setX(!x); }
      if (functionBody.type === "BlockStatement" && functionBody.body.length > 0) {
        for (const stmt of functionBody.body) {
          if (stmt.type === "ExpressionStatement") {
            stateVariable = checkCallExpression(stmt.expression);
            if (stateVariable) break;
          }
        }
      }

      return stateVariable;
    }

    function createStringConversionFix(fixer, node) {
      const expression = node.expression;

      let identifierName;

      if (expression.type === "Identifier") {
        identifierName = expression.name;
      } else if (
        expression.type === "UnaryExpression" &&
        expression.operator === "!"
      ) {
        identifierName = sourceCode.getText(expression.argument);
        return fixer.replaceText(
          node,
          `{${identifierName} ? 'false' : 'true'}`
        );
      } else {
        const exprText = sourceCode.getText(expression);
        return fixer.replaceText(node, `{${exprText} ? 'true' : 'false'}`);
      }

      return fixer.replaceText(node, `{${identifierName} ? 'true' : 'false'}`);
    }

    return {
      JSXOpeningElement(node) {
        const attributes = node.attributes || [];
        const hasHandler = hasInteractiveHandler(attributes);
        const role = getRoleValue(attributes);
        const presentAriaAttrs = new Set(
          attributes
            .filter(
              (attr) =>
                attr.type === "JSXAttribute" &&
                attr.name &&
                typeof attr.name.name === "string" &&
                attr.name.name.startsWith("aria-")
            )
            .map((attr) => attr.name.name)
        );

        if (role && hasHandler && ROLE_REQUIRED_DYNAMIC_ARIA[role]) {
          const requiredAria = ROLE_REQUIRED_DYNAMIC_ARIA[role];
          if (!presentAriaAttrs.has(requiredAria)) {
            context.report({
              node: node.name,
              messageId: "missingStateBinding",
              data: {
                role,
                ariaAttr: requiredAria,
              },
            });
          }
        }

        attributes.forEach((attr) => {
          if (attr.type !== "JSXAttribute") return;

          const attrName = attr.name.name;

          if (!DYNAMIC_ARIA_ATTRIBUTES[attrName]) return;
          if (matchesIgnorePattern(attrName)) return;

          const attrValue = attr.value;
          if (!attrValue) return;
          if (matchesIgnorePattern(sourceCode.getText(attrValue))) return;

          if (
            isBooleanIdentifier(attrValue) &&
            !hasProperStringConversion(attrValue) &&
            DYNAMIC_ARIA_ATTRIBUTES[attrName].validValues &&
            (DYNAMIC_ARIA_ATTRIBUTES[attrName].validValues.includes("true") || DYNAMIC_ARIA_ATTRIBUTES[attrName].validValues.includes("false"))
          ) {
            context.report({
              node: attr,
              messageId: "booleanBinding",
              data: {
                ariaAttr: attrName,
              },
              suggest: [
                {
                  messageId: "suggestStringConversion",
                  data: { ariaAttr: attrName },
                  fix(fixer) {
                    return createStringConversionFix(fixer, attrValue);
                  },
                },
              ],
            });
            return;
          }

          if (isStaticValue(attrValue) && hasHandler) {
            const handlers = attributes.filter(
              (a) =>
                a.type === "JSXAttribute" &&
                interactiveHandlers.includes(a.name.name)
            );

            const handlerNames = handlers.map((a) => a.name.name);

            // Try to extract state variable from handler for auto-fix
            let stateVariable = null;
            for (const handler of handlers) {
              stateVariable = extractStateVariableFromHandler(handler);
              if (stateVariable) break;
            }
            if (matchesIgnorePattern(stateVariable)) {
              stateVariable = null;
            }

            context.report({
              node: attr,
              messageId: "staticValueWithHandler",
              data: {
                ariaAttr: attrName,
                handler: handlerNames.join(", "),
              },
              suggest: stateVariable
                ? [
                    {
                      messageId: "suggestStateBinding",
                      data: { ariaAttr: attrName },
                      fix(fixer) {
                        return fixer.replaceText(
                          attrValue,
                          `{${stateVariable} ? 'true' : 'false'}`
                        );
                      },
                    },
                  ]
                : undefined,
            });
            return;
          }

          if (
            role &&
            INTERACTIVE_ROLES.includes(role) &&
            isStaticValue(attrValue)
          ) {
            context.report({
              node: attr,
              messageId: "missingStateBinding",
              data: {
                role: role,
                ariaAttr: attrName,
              },
            });
            return;
          }
        });
      },
    };
  },
};

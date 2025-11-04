import { useState } from "react";

// Example 1: Boolean value directly bound (auto-fixable)
function ToggleButton() {
  const [isOpen, setIsOpen] = useState(false);

  return <button onClick={() => setIsOpen(!isOpen)}>Toggle Menu</button>;
}

// Example 2: Static value with interactive handler (auto-fixable with smart detection!)
function ExpandableSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div onClick={() => setExpanded(!expanded)} aria-expanded="false">
      Click to expand
    </div>
  );
}

// Example 3: Interactive role with static ARIA (manual fix required)
function CustomTab() {
  return (
    <div role="tab" aria-selected="true">
      Tab 1
    </div>
  );
}

// Example 4: Logical expression without string conversion (auto-fixable)
function ConditionalButton({ isActive, hasPermission }) {
  return (
    <button aria-pressed={isActive && hasPermission ? "true" : "false"}>
      Conditional Button
    </button>
  );
}

// Example 5: Negation without string conversion (auto-fixable)
function InvertedButton() {
  const [isHidden, setIsHidden] = useState(true);

  return <div aria-hidden={isHidden ? "false" : "true"}>Content</div>;
}

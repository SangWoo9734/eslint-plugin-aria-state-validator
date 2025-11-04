import React, { useState } from 'react';

// Example 1: Proper ternary string conversion
function ToggleButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <button aria-expanded={isOpen ? 'true' : 'false'} onClick={() => setIsOpen(!isOpen)}>
      Toggle Menu
    </button>
  );
}

// Example 2: Dynamic state with handler
function ExpandableSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div onClick={() => setExpanded(!expanded)} aria-expanded={expanded ? 'true' : 'false'}>
      Click to expand
    </div>
  );
}

// Example 3: Interactive role with dynamic state
function CustomTab() {
  const [selected, setSelected] = useState(true);

  return (
    <div role="tab" aria-selected={selected ? 'true' : 'false'} onClick={() => setSelected(true)}>
      Tab 1
    </div>
  );
}

// Example 4: Logical expression with proper string conversion
function ConditionalButton({ isActive, hasPermission }) {
  return (
    <button aria-pressed={isActive && hasPermission ? 'true' : 'false'}>
      Conditional Button
    </button>
  );
}

// Example 5: Inverted boolean with ternary
function InvertedButton() {
  const [isHidden, setIsHidden] = useState(true);

  return (
    <div aria-hidden={!isHidden ? 'true' : 'false'}>
      Content
    </div>
  );
}

// Example 6: Using String() function
function StringMethod() {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <button aria-pressed={String(isPressed)}>
      String Method
    </button>
  );
}

// Example 7: Using toString() method
function ToStringMethod() {
  const [isModal, setIsModal] = useState(true);

  return (
    <div role="dialog" aria-modal={isModal.toString()}>
      Modal Dialog
    </div>
  );
}

// Example 8: Static ARIA on non-interactive element is OK
function StaticLabel() {
  return (
    <div aria-label="Static label text">
      Non-interactive content
    </div>
  );
}

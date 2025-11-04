// VALID EXAMPLES

function ValidExamples() {
  return (
    <>
      {/* Valid aria-label */}
      <button aria-label="Close dialog">X</button>

      {/* Valid aria-labelledby */}
      <div aria-labelledby="heading-id">
        <h2 id="heading-id">Section Title</h2>
        Content here
      </div>

      {/* Valid boolean ARIA attributes */}
      <div aria-hidden="true">Hidden content</div>
      <input type="text" aria-required="true" aria-disabled="false" />

      {/* Valid enum ARIA attributes */}
      <div aria-live="polite">Live region</div>
      <div aria-current="page">Current page</div>
      <div aria-autocomplete="list">Autocomplete field</div>

      {/* Valid custom role */}
      <div role="button" tabIndex={0}>
        Custom button
      </div>

      {/* Link with different role is OK */}
      <a href="#" role="button">
        Link styled as button
      </a>
    </>
  );
}

// INVALID EXAMPLES

function InvalidExamples() {
  return (
    <>
      {/* Invalid: Typo in ARIA property */}
      <button aria-labell="Close">X</button>

      {/* Invalid: Empty aria-label */}
      <div aria-label="">Content</div>

      {/* Invalid: Wrong boolean value */}
      <div aria-hidden="yes">Content</div>
      <div aria-disabled="1">Content</div>

      {/* Invalid: Wrong enum value */}
      <div aria-live="loud">Live region</div>
      <div aria-current="active">Current item</div>

      {/* Invalid: Conflicting attributes */}
      <div aria-label="Label" aria-labelledby="other-id">
        Conflicting labels
      </div>

      {/* Invalid: Redundant roles */}
      <button>Already a button</button>
      <nav role="navigation">Already navigation</nav>
      <a href="#" role="link">
        Already a link
      </a>

      {/* Invalid: Wrong value type */}
      <div aria-required="yes">Required field</div>
      <div aria-atomic="on">Atomic region</div>
    </>
  );
}

export { InvalidExamples, ValidExamples };

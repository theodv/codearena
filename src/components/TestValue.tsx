// Keep large fixtures readable on phones without hiding the complete value.
export function TestValue({ label, value }: { label: string; value: unknown }) {
  const text = JSON.stringify(value) ?? "undefined";
  if (text.length <= 350)
    return (
      <code>
        {label}: {text}
      </code>
    );
  return (
    <details className="test-value">
      <summary>
        <span>
          {label}: <code>{text.slice(0, 350)}…</code>
        </span>
        <span className="test-value-toggle">Show full value</span>
      </summary>
      <code>{text}</code>
    </details>
  );
}

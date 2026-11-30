import React from 'react';

const TOKENS = /(#?\{\{\w+\}\})/g;
const PARTS = /(\[[^\]\n]+\]|#?\{\{\w+\}\})/g;

const Token = ({ part, values, fields }) => {
  const [, hash, key] = part.match(/^(#?)\{\{(\w+)\}\}$/);
  const value = (values[key] || '').trim();
  if (value) {
    return (
      <span className="rt-filled">
        {hash}
        {hash ? value.replace(/\s+/g, '') : value}
      </span>
    );
  }
  const label = fields.find((f) => f.key === key)?.label || key;
  return (
    <span className="rt-field" title="Fill this in under “Make it yours”">
      {hash}
      {label}
    </span>
  );
};

const renderTokens = (text, values, fields) =>
  text.split(TOKENS).map((part, i) =>
    /^#?\{\{\w+\}\}$/.test(part) ? (
      <Token key={i} part={part} values={values} fields={fields} />
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );

/**
 * Renders tool text: {{field}} tokens become the user's value (or a labelled
 * chip when empty) and [blanks] are highlighted as things to fill in. Fields
 * inside a blank, e.g. "[{{city}} heat]", are filled too.
 */
const RichText = ({ text, values = {}, fields = [] }) => (
  <>
    {text.split(PARTS).map((part, i) => {
      if (/^\[[^\]]+\]$/.test(part)) {
        return (
          <span key={i} className="rt-blank" title="Replace this for each post">
            {renderTokens(part.slice(1, -1), values, fields)}
          </span>
        );
      }
      if (/^#?\{\{\w+\}\}$/.test(part)) {
        return <Token key={i} part={part} values={values} fields={fields} />;
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    })}
  </>
);

export default RichText;

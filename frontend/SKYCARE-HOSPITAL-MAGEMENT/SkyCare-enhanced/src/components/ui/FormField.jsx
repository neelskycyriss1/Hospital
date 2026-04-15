import React, { useState } from 'react';
import Icon from './Icon';
import { C } from '../../utils/constants';

const baseInput = (hasError, extraPad) => ({
  width: '100%',
  padding: extraPad || '11px 14px',
  border: `1.5px solid ${hasError ? C.danger : C.border}`,
  borderRadius: 10,
  fontSize: 14,
  fontFamily: "'Plus Jakarta Sans', 'Nunito', sans-serif",
  color: C.text,
  background: '#F8FAFC',
  boxSizing: 'border-box',
  transition: 'border-color .2s, box-shadow .2s',
});

const labelStyle = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  color: C.textMuted,
  textTransform: 'uppercase',
  letterSpacing: 0.7,
  marginBottom: 6,
};

// ─── TextInput ────────────────────────────────────────────────────────────────
export function TextInput({ label, value, onChange, placeholder, type = 'text', error, hint, hintColor, readOnly, autoFocus }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={labelStyle}>{label}</label>}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...baseInput(!!error),
          borderColor: error ? C.danger : focused ? C.primary : C.border,
          boxShadow: focused && !error ? `0 0 0 3px rgba(30,64,175,.1)` : 'none',
          background: readOnly ? '#F1F5F9' : '#F8FAFC',
        }}
      />
      {error && (
        <p style={{ margin: 0, fontSize: 11, color: C.danger, fontWeight: 600 }}>{error}</p>
      )}
      {hint && (
        <p style={{ margin: 0, fontSize: 11, color: hintColor || C.success, fontWeight: 600 }}>
          {hintColor ? '⚠ ' : '✓ '}{hint}
        </p>
      )}
    </div>
  );
}

// ─── PasswordInput ────────────────────────────────────────────────────────────
export function PasswordInput({ label, value, onChange, placeholder, error }) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            ...baseInput(!!error, '11px 42px 11px 14px'),
            borderColor: error ? C.danger : focused ? C.primary : C.border,
            boxShadow: focused && !error ? `0 0 0 3px rgba(30,64,175,.1)` : 'none',
          }}
        />
        <button
          type="button"
          onClick={() => setShow(p => !p)}
          style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 0,
          }}
        >
          <Icon name={show ? 'eyeOff' : 'eye'} size={16} color={C.textMuted} />
        </button>
      </div>
      {error && (
        <p style={{ margin: 0, fontSize: 11, color: C.danger, fontWeight: 600 }}>{error}</p>
      )}
    </div>
  );
}

// ─── SelectInput ──────────────────────────────────────────────────────────────
export function SelectInput({ label, value, onChange, options, error }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={labelStyle}>{label}</label>}
      <select
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...baseInput(!!error),
          cursor: 'pointer',
          borderColor: error ? C.danger : focused ? C.primary : C.border,
          boxShadow: focused && !error ? `0 0 0 3px rgba(30,64,175,.1)` : 'none',
        }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && (
        <p style={{ margin: 0, fontSize: 11, color: C.danger, fontWeight: 600 }}>{error}</p>
      )}
    </div>
  );
}

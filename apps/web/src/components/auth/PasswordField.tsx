import { useState } from 'react';

type PasswordFieldProps = {
  name?: string;
  label?: string;
  hint?: string;
  autoComplete?: string;
  placeholder?: string;
};

export function PasswordField({ name = 'password', label, hint, autoComplete, placeholder }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      {label ? <label htmlFor={name} className="font-label text-label-md text-light-on-surface">{label}</label> : null}
      <div className="relative flex items-center">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete={autoComplete ?? (label ? 'new-password' : 'current-password')}
          placeholder={placeholder ?? (label ? 'Mínimo de 8 caracteres' : 'Digite sua senha')}
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 pr-20 font-body text-body-md text-light-on-surface outline-none placeholder:text-light-placeholder focus:border-light-primary focus:ring-1 focus:ring-light-primary"
        />
        <button type="button" onClick={() => setVisible((current) => !current)} className="absolute right-2 rounded px-2 py-1 font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-light-primary" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}>
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {hint ? <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span> : null}
    </div>
  );
}

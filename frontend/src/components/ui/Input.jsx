import { useState } from 'react';
import './Input.css';

const Input = ({
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    error,
    icon,
    name,
    required = false,
    disabled = false,
    className = '',
    ...props
}) => {
    const [focused, setFocused] = useState(false);
    const hasValue = value && value.length > 0;

    return (
        <div className={`input-group ${focused ? 'focused' : ''} ${error ? 'error' : ''} ${className}`}>
            {icon && <span className="input-icon">{icon}</span>}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={focused ? placeholder : ' '}
                required={required}
                disabled={disabled}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className={`input-field ${icon ? 'has-icon' : ''}`}
                {...props}
            />
            {label && (
                <label className={`input-label ${focused || hasValue ? 'floating' : ''}`}>
                    {label}
                    {required && <span className="required-star">*</span>}
                </label>
            )}
            {error && <span className="input-error">{error}</span>}
        </div>
    );
};

export default Input;

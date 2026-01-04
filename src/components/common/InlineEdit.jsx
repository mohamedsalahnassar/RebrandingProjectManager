import React, { useState, useRef, useEffect } from 'react';

/**
 * InlineEdit Component
 * For inline text, select, and date editing in tables
 * 
 * @param {Object} props
 * @param {string} props.value - Current value
 * @param {function} props.onSave - Callback when value is saved
 * @param {string} props.type - 'text' | 'select' | 'date' | 'textarea' | 'number'
 * @param {Array} props.options - Options for select type [{ value, label }]
 * @param {string} props.placeholder - Placeholder text
 * @param {boolean} props.disabled - Disable editing
 */
export default function InlineEdit({
    value,
    onSave,
    type = 'text',
    options = [],
    placeholder = 'Click to edit',
    disabled = false,
    className = ''
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const inputRef = useRef(null);

    useEffect(() => {
        setEditValue(value);
    }, [value]);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (type === 'text' || type === 'textarea') {
                inputRef.current.select();
            }
        }
    }, [isEditing, type]);

    const handleStart = () => {
        if (disabled) return;
        setIsEditing(true);
        setEditValue(value);
    };

    const handleSave = () => {
        setIsEditing(false);
        if (editValue !== value) {
            onSave(editValue);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditValue(value);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && type !== 'textarea') {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            handleCancel();
        } else if (e.key === 'Tab') {
            handleSave();
        }
    };

    const handleBlur = () => {
        // Small delay to allow click events to fire
        setTimeout(() => handleSave(), 100);
    };

    if (!isEditing) {
        // Display mode
        let displayValue = value;

        if (type === 'select' && options.length > 0) {
            const option = options.find(o => o.value === value);
            displayValue = option ? option.label : value;
        }

        return (
            <span
                className={`inline-edit-display ${className} ${disabled ? 'disabled' : ''}`}
                onClick={handleStart}
                style={{
                    cursor: disabled ? 'default' : 'pointer',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    display: 'inline-block',
                    minWidth: '60px',
                    color: value ? 'inherit' : 'var(--color-text-muted)',
                    transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => {
                    if (!disabled) e.target.style.background = 'rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.background = 'transparent';
                }}
            >
                {displayValue || placeholder}
            </span>
        );
    }

    // Edit mode
    const commonProps = {
        ref: inputRef,
        value: editValue || '',
        onChange: (e) => setEditValue(e.target.value),
        onKeyDown: handleKeyDown,
        onBlur: handleBlur,
        className: `inline-input ${className}`,
        style: { minWidth: '100px' }
    };

    switch (type) {
        case 'select':
            return (
                <select {...commonProps} className="form-select" style={{ padding: '4px 8px', fontSize: 'inherit' }}>
                    <option value="">Select...</option>
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            );

        case 'date':
            return (
                <input
                    {...commonProps}
                    type="date"
                    className="form-input"
                    style={{ padding: '4px 8px', fontSize: 'inherit' }}
                />
            );

        case 'number':
            return (
                <input
                    {...commonProps}
                    type="number"
                    min="0"
                    className="form-input"
                    style={{ padding: '4px 8px', fontSize: 'inherit', width: '80px' }}
                />
            );

        case 'textarea':
            return (
                <textarea
                    {...commonProps}
                    rows={3}
                    className="form-textarea"
                    style={{ padding: '8px', fontSize: 'inherit' }}
                />
            );

        default:
            return (
                <input
                    {...commonProps}
                    type="text"
                    placeholder={placeholder}
                />
            );
    }
}

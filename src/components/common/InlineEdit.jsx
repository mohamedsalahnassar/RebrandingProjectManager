import React from 'react';
import { useState, useRef, useEffect } from 'react';
import './InlineEdit.css';

/**
 * InlineEdit - Editable text/select that appears inline
 * @param {string} value - Current value
 * @param {function} onSave - Callback when value is saved
 * @param {string} type - 'text' | 'textarea' | 'select' | 'date'
 * @param {array} options - For select type: [{ value, label }]
 * @param {string} placeholder - Placeholder text
 * @param {string} className - Additional CSS class
 * @param {boolean} multiline - Allow textarea for long text
 */
export default function InlineEdit({
    value,
    onSave,
    type = 'text',
    options = [],
    placeholder = 'Click to edit...',
    className = '',
    displayValue = null,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (type === 'text' || type === 'textarea') {
                inputRef.current.select();
            }
        }
    }, [isEditing, type]);

    useEffect(() => {
        setEditValue(value);
    }, [value]);

    const handleClick = () => {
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
        // Small delay to allow click on other elements
        setTimeout(() => {
            if (isEditing) {
                handleSave();
            }
        }, 150);
    };

    if (isEditing) {
        if (type === 'select') {
            return (
                <select
                    ref={inputRef}
                    className={`inline-edit-input inline-edit-select ${className}`}
                    value={editValue}
                    onChange={(e) => {
                        setEditValue(e.target.value);
                        onSave(e.target.value);
                        setIsEditing(false);
                    }}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                >
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            );
        }

        if (type === 'textarea') {
            return (
                <textarea
                    ref={inputRef}
                    className={`inline-edit-input inline-edit-textarea ${className}`}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    rows={2}
                />
            );
        }

        if (type === 'date') {
            return (
                <input
                    ref={inputRef}
                    type="date"
                    className={`inline-edit-input inline-edit-date ${className}`}
                    value={editValue}
                    onChange={(e) => {
                        setEditValue(e.target.value);
                        onSave(e.target.value);
                        setIsEditing(false);
                    }}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                />
            );
        }

        return (
            <input
                ref={inputRef}
                type="text"
                className={`inline-edit-input ${className}`}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
            />
        );
    }

    const display = displayValue !== null ? displayValue : value;

    return (
        <span
            className={`inline-edit-display ${!display ? 'inline-edit-empty' : ''} ${className}`}
            onClick={handleClick}
            title="Click to edit"
        >
            {display || placeholder}
        </span>
    );
}

// CSV helper utilities for data import/export

/**
 * Convert array of objects to CSV string
 */
export const arrayToCSV = (data, columns) => {
    if (!data || data.length === 0) return '';

    const headers = columns || Object.keys(data[0]);
    const rows = data.map(item =>
        headers.map(header => {
            const value = item[header];
            // Handle nested objects by stringifying them
            const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value ?? '');
            // Escape quotes and wrap in quotes if contains comma or newline
            if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
        }).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
};

/**
 * Parse CSV string to array of objects
 */
export const csvToArray = (csvString, hasHeaders = true) => {
    if (!csvString || csvString.trim() === '') return [];

    const lines = csvString.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    const parseRow = (row) => {
        const values = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < row.length; i++) {
            const char = row[i];

            if (char === '"') {
                if (inQuotes && row[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim());

        return values;
    };

    const headers = hasHeaders ? parseRow(lines[0]) : null;
    const dataLines = hasHeaders ? lines.slice(1) : lines;

    return dataLines.map(line => {
        const values = parseRow(line);
        if (headers) {
            return headers.reduce((obj, header, index) => {
                obj[header] = values[index] ?? '';
                return obj;
            }, {});
        }
        return values;
    });
};

/**
 * Download data as CSV file
 */
export const downloadCSV = (data, filename, columns) => {
    const csv = arrayToCSV(data, columns);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * Read CSV file and parse to array
 */
export const readCSVFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const result = csvToArray(e.target.result);
                resolve(result);
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
};

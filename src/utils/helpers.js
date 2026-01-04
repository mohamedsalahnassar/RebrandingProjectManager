import { format, parseISO, isWithinInterval, areIntervalsOverlapping, eachDayOfInterval, isWeekend, addDays, startOfMonth, endOfMonth, differenceInDays } from 'date-fns';

/**
 * Format a date string to display format
 * @param {string} dateString - ISO date string (YYYY-MM-DD)
 * @param {string} formatStr - date-fns format string
 * @returns {string} Formatted date
 */
export function formatDate(dateString, formatStr = 'MMM d, yyyy') {
    if (!dateString) return '';
    try {
        return format(parseISO(dateString), formatStr);
    } catch {
        return dateString;
    }
}

/**
 * Format a date range
 * @param {string} startDate - Start date string
 * @param {string} endDate - End date string
 * @returns {string} Formatted date range
 */
export function formatDateRange(startDate, endDate) {
    if (!startDate || !endDate) return '';
    return `${formatDate(startDate, 'MMM d')} - ${formatDate(endDate, 'MMM d, yyyy')}`;
}

/**
 * Check if two date ranges overlap
 * @param {Object} range1 - { startDate, endDate }
 * @param {Object} range2 - { startDate, endDate }
 * @returns {boolean}
 */
export function doDateRangesOverlap(range1, range2) {
    if (!range1.startDate || !range1.endDate || !range2.startDate || !range2.endDate) {
        return false;
    }
    try {
        return areIntervalsOverlapping(
            { start: parseISO(range1.startDate), end: parseISO(range1.endDate) },
            { start: parseISO(range2.startDate), end: parseISO(range2.endDate) },
            { inclusive: true }
        );
    } catch {
        return false;
    }
}

/**
 * Check if a date is within a range
 * @param {string} date - Date to check
 * @param {string} startDate - Range start
 * @param {string} endDate - Range end
 * @returns {boolean}
 */
export function isDateInRange(date, startDate, endDate) {
    if (!date || !startDate || !endDate) return false;
    try {
        return isWithinInterval(parseISO(date), {
            start: parseISO(startDate),
            end: parseISO(endDate)
        });
    } catch {
        return false;
    }
}

/**
 * Get all days in a date range
 * @param {string} startDate 
 * @param {string} endDate 
 * @returns {Date[]}
 */
export function getDaysInRange(startDate, endDate) {
    if (!startDate || !endDate) return [];
    try {
        return eachDayOfInterval({
            start: parseISO(startDate),
            end: parseISO(endDate)
        });
    } catch {
        return [];
    }
}

/**
 * Check if a date is a weekend
 * @param {Date|string} date 
 * @returns {boolean}
 */
export function isWeekendDay(date) {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return isWeekend(d);
}

/**
 * Get the number of days between two dates
 * @param {string} startDate 
 * @param {string} endDate 
 * @returns {number}
 */
export function getDaysDifference(startDate, endDate) {
    if (!startDate || !endDate) return 0;
    try {
        return differenceInDays(parseISO(endDate), parseISO(startDate)) + 1;
    } catch {
        return 0;
    }
}

/**
 * Get today's date as ISO string
 * @returns {string}
 */
export function getTodayISO() {
    return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Add days to a date
 * @param {string} dateString 
 * @param {number} days 
 * @returns {string}
 */
export function addDaysToDate(dateString, days) {
    if (!dateString) return '';
    try {
        return format(addDays(parseISO(dateString), days), 'yyyy-MM-dd');
    } catch {
        return dateString;
    }
}

/**
 * Get month boundaries
 * @param {Date} date 
 * @returns {{ start: Date, end: Date }}
 */
export function getMonthBoundaries(date = new Date()) {
    return {
        start: startOfMonth(date),
        end: endOfMonth(date)
    };
}

/**
 * Calculate member availability for a module period
 * @param {string} memberId 
 * @param {Object} moduleRange - { startDate, endDate }
 * @param {Array} assignments - All assignments
 * @param {Array} modules - All modules
 * @param {Array} leaves - All leaves
 * @returns {{ status: 'available'|'partial'|'busy'|'on-leave', conflicts: Array }}
 */
export function calculateMemberAvailability(memberId, moduleRange, assignments, modules, leaves) {
    if (!moduleRange.startDate || !moduleRange.endDate) {
        return { status: 'available', conflicts: [] };
    }

    const conflicts = [];

    // Check for leave conflicts
    const memberLeaves = leaves.filter(l => l.memberId === memberId);
    for (const leave of memberLeaves) {
        if (doDateRangesOverlap(moduleRange, leave)) {
            conflicts.push({
                type: 'leave',
                reason: leave.reason || leave.type,
                startDate: leave.startDate,
                endDate: leave.endDate
            });
        }
    }

    // Check for assignment conflicts
    const memberAssignments = assignments.filter(a => a.memberId === memberId);
    for (const assignment of memberAssignments) {
        const assignedModule = modules.find(m => m.id === assignment.module);
        if (assignedModule && doDateRangesOverlap(moduleRange, assignedModule)) {
            conflicts.push({
                type: 'assignment',
                moduleName: assignedModule.name,
                moduleId: assignedModule.id,
                startDate: assignedModule.startDate,
                endDate: assignedModule.endDate
            });
        }
    }

    if (conflicts.length === 0) {
        return { status: 'available', conflicts: [] };
    }

    // Check if any leave covers the entire period
    const hasFullLeave = conflicts.some(c =>
        c.type === 'leave' &&
        parseISO(c.startDate) <= parseISO(moduleRange.startDate) &&
        parseISO(c.endDate) >= parseISO(moduleRange.endDate)
    );

    if (hasFullLeave) {
        return { status: 'on-leave', conflicts };
    }

    // Check how much overlap there is
    const moduleDays = getDaysDifference(moduleRange.startDate, moduleRange.endDate);
    let conflictDays = 0;

    const moduleDates = getDaysInRange(moduleRange.startDate, moduleRange.endDate);
    for (const day of moduleDates) {
        const dayStr = format(day, 'yyyy-MM-dd');
        const hasConflict = conflicts.some(c => isDateInRange(dayStr, c.startDate, c.endDate));
        if (hasConflict) conflictDays++;
    }

    if (conflictDays >= moduleDays * 0.8) {
        return { status: 'busy', conflicts };
    }

    return { status: 'partial', conflicts };
}

/**
 * Get initials from a name
 * @param {string} name 
 * @returns {string}
 */
export function getInitials(name) {
    if (!name) return '?';
    return name
        .split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

/**
 * Calculate progress percentage
 * @param {number} completed 
 * @param {number} total 
 * @returns {number}
 */
export function calculateProgress(completed, total) {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
}

/**
 * Group items by a key
 * @param {Array} items 
 * @param {string|Function} key 
 * @returns {Object}
 */
export function groupBy(items, key) {
    return items.reduce((acc, item) => {
        const keyValue = typeof key === 'function' ? key(item) : item[key];
        if (!acc[keyValue]) {
            acc[keyValue] = [];
        }
        acc[keyValue].push(item);
        return acc;
    }, {});
}

/**
 * Sort items by date
 * @param {Array} items 
 * @param {string} dateKey 
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array}
 */
export function sortByDate(items, dateKey, order = 'asc') {
    return [...items].sort((a, b) => {
        const dateA = a[dateKey] ? parseISO(a[dateKey]) : new Date(0);
        const dateB = b[dateKey] ? parseISO(b[dateKey]) : new Date(0);
        return order === 'asc' ? dateA - dateB : dateB - dateA;
    });
}

/**
 * Filter items by search query
 * @param {Array} items 
 * @param {string} query 
 * @param {string[]} keys - Keys to search in
 * @returns {Array}
 */
export function filterBySearch(items, query, keys) {
    if (!query.trim()) return items;
    const lowerQuery = query.toLowerCase();
    return items.filter(item =>
        keys.some(key => {
            const value = item[key];
            return value && String(value).toLowerCase().includes(lowerQuery);
        })
    );
}

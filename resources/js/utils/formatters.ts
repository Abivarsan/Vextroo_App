/**
 * Global Formatters for Vextroo (London, UK Region)
 * Currency: British Pounds Sterling (GBP, £)
 * Timezone: Europe/London with automatic Daylight Saving Time (GMT in winter, BST in summer)
 */

/**
 * Formats a monetary number in GBP (£) using en-GB standards.
 * Example: 1250.5 -> "£1,250.50"
 */
export function formatCurrency(val: number | string | null | undefined): string {
    const num = Number(val) || 0;
    return '£' + num.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

/**
 * Formats an ISO string or timestamp to London local date and time.
 * Handles automatic GMT (winter, UTC+0) and BST (summer, UTC+1).
 * Example: "19 Oct 2026, 13:45"
 */
export function formatLondonDateTime(dateStr: string | null | undefined): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);

    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(d);
}

/**
 * Formats an ISO string or date to London local date.
 * Example: "19 Oct 2026"
 */
export function formatLondonDate(dateStr: string | null | undefined): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);

    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(d);
}

/**
 * Returns today's date formatted as YYYY-MM-DD in Europe/London time zone.
 * Use for default values in HTML5 <input type="date"> forms.
 */
export function getLondonTodayDate(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());
}

/**
 * Returns a future or past date offset by days from today in Europe/London time zone.
 * Example: getLondonOffsetDate(30) -> 30 days in the future (YYYY-MM-DD)
 */
export function getLondonOffsetDate(offsetDays: number): string {
    const target = new Date();
    target.setDate(target.getDate() + offsetDays);
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(target);
}

/** Seconds until the next local midnight in America/Toronto (handles DST correctly). */
// utils/time.ts (or at top of your controller file)
export function secondsUntilTorontoMidnight(now = new Date()): number {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        hour12: false,
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(now);

    const get = (t: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find(p => p.type === t)?.value);

    const h = get("hour");
    const m = get("minute");
    const s = get("second");

    // If any are NaN, fail fast so you see it in logs
    if (![h, m, s].every(Number.isFinite)) {
        throw new Error("failed_to_parse_toronto_time_parts");
    }

    const elapsed = h * 3600 + m * 60 + s;
    const remaining = 24 * 3600 - elapsed;
    // If already midnight, roll to next day
    return remaining > 0 ? remaining : 24 * 3600;
}

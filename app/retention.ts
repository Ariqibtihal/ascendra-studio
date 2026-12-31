/** How long data is kept. The privacy page and the daily cleanup both read this. */
export const reportDays=90,idleMonths=12,faultDays=30,backupDays=14;
/** Sessions kept for each account. Only the newest one is shown; without a limit they would pile up. */
export const mostSessions=200;
/** Different faults kept at once. */
export const mostFaults=300;
/** Bytes that all stored pictures may take. The free database holds 1 GB, and scores must always fit. */
export const reportSpace=300_000_000;

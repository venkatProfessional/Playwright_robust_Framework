import baseLogger from './logger/logger';

const SECRET_PATTERNS: RegExp[] = [
    /\bsk-[A-Za-z0-9_-]{16,}\b/g,
    /\bAIza[0-9A-Za-z_-]{20,}\b/g,
    /\bBearer\s+[A-Za-z0-9._-]{10,}\b/gi,
    /\bghp_[A-Za-z0-9]{20,}\b/g,
    /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
];

/**
 * Redacts API keys, Bearer tokens, and common secrets from log strings.
 */
export function redactSecrets(input: string): string {
    let output = input;
    for (const pattern of SECRET_PATTERNS) {
        output = output.replace(pattern, (match) => {
            if (match.toLowerCase().startsWith('bearer ')) {
                return 'Bearer [REDACTED]';
            }
            const prefix = match.slice(0, 4);
            return `${prefix}***[REDACTED]`;
        });
    }
    return output;
}

export const aiLogger = {
    info(message: string, meta?: Record<string, unknown>): void {
        if (meta) {
            baseLogger.info(meta, redactSecrets(message));
        } else {
            baseLogger.info(redactSecrets(message));
        }
    },
    warn(message: string, meta?: Record<string, unknown>): void {
        if (meta) {
            baseLogger.warn(meta, redactSecrets(message));
        } else {
            baseLogger.warn(redactSecrets(message));
        }
    },
    error(message: string, meta?: Record<string, unknown>): void {
        if (meta) {
            baseLogger.error(meta, redactSecrets(message));
        } else {
            baseLogger.error(redactSecrets(message));
        }
    },
};

export default aiLogger;

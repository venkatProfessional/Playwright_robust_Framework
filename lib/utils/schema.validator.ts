import { z } from 'zod';

export function validateSchema<T>(
    schema: z.ZodType<T>,
    payload: unknown,
    context = 'API response'
): T {
    const result = schema.safeParse(payload);
    if (!result.success) {
        const issues = result.error.issues
            .map((issue) => `${issue.path.join('.') || '<root>'}: ${issue.message}`)
            .join('; ');
        throw new Error(`Schema validation failed for ${context}: ${issues}`);
    }
    return result.data;
}

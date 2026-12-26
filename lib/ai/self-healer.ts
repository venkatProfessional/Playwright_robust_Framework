import * as fs from 'fs';
import * as path from 'path';

export interface LocatorSuggestion {
    file: string;
    line: number;
    currentSelector: string;
    suggestion: string;
}

const CSS_SELECTOR_PATTERNS: Array<{ regex: RegExp; hint: string }> = [
    {
        regex: /['"`]input\[name=["']([^"']+)["']\]['"`]/,
        hint: 'Prefer page.getByPlaceholder(...) or page.getByLabel(...) or page.getByRole("textbox", { name: ... })',
    },
    {
        regex: /['"`]button\[type=["']submit["']\]['"`]/,
        hint: 'Prefer page.getByRole("button", { name: /login|submit|save/i })',
    },
    {
        regex: /['"`]\.[a-zA-Z0-9_-]+['"`]/,
        hint: 'CSS class selector detected; prefer getByRole, getByText, or getByTestId inside ui/pages/',
    },
];

/**
 * Scans Page Objects in ui/pages/ and suggests resilient Playwright locators
 * without ever modifying or weakening test assertions.
 */
export function suggestLocatorImprovements(rootDir = process.cwd()): LocatorSuggestion[] {
    const pagesDir = path.join(rootDir, 'ui', 'pages');
    if (!fs.existsSync(pagesDir)) {
        return [];
    }

    const suggestions: LocatorSuggestion[] = [];
    for (const entry of fs.readdirSync(pagesDir, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.ts')) continue;
        const fullPath = path.join(pagesDir, entry.name);
        const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);

        lines.forEach((line, idx) => {
            for (const pattern of CSS_SELECTOR_PATTERNS) {
                const match = line.match(pattern.regex);
                if (match) {
                    suggestions.push({
                        file: path.relative(rootDir, fullPath),
                        line: idx + 1,
                        currentSelector: match[0],
                        suggestion: pattern.hint,
                    });
                    break;
                }
            }
        });
    }

    return suggestions;
}

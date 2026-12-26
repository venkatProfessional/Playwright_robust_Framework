import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { redactSecrets } from '../logger';

export type AIProviderName =
    | 'none'
    | 'opencode'
    | 'openai'
    | 'gemini'
    | 'claude'
    | 'openrouter'
    | 'local';

export interface AIRequest {
    systemPrompt: string;
    userPrompt: string;
    model?: string;
}

export interface AIResponse {
    provider: AIProviderName;
    model: string;
    content: string;
    offlineFallback: boolean;
}

export function resolveAIProvider(): AIProviderName {
    const raw = (process.env.AI_PROVIDER || 'none').trim().toLowerCase();
    const valid: AIProviderName[] = [
        'none',
        'opencode',
        'openai',
        'gemini',
        'claude',
        'openrouter',
        'local',
    ];
    return valid.includes(raw as AIProviderName) ? (raw as AIProviderName) : 'none';
}

function offlineResponse(provider: AIProviderName, reason: string, promptPreview: string): AIResponse {
    return {
        provider,
        model: 'offline-deterministic',
        offlineFallback: true,
        content: [
            `[Offline Fallback | provider=${provider}] ${reason}`,
            '',
            'Prompt context prepared successfully:',
            promptPreview.slice(0, 500),
        ].join('\n'),
    };
}

async function callOpenAIStyle(
    endpoint: string,
    apiKey: string | undefined,
    model: string,
    req: AIRequest,
    extraHeaders: Record<string, string> = {}
): Promise<string> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...extraHeaders,
    };
    if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
    }

    const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            model,
            messages: [
                { role: 'system', content: req.systemPrompt },
                { role: 'user', content: req.userPrompt },
            ],
            temperature: 0.2,
        }),
    });

    if (!res.ok) {
        const errText = redactSecrets(await res.text());
        throw new Error(`HTTP ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || '';
}

async function callGemini(apiKey: string, model: string, req: AIRequest): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            systemInstruction: { parts: [{ text: req.systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: req.userPrompt }] }],
            generationConfig: { temperature: 0.2 },
        }),
    });

    if (!res.ok) {
        const errText = redactSecrets(await res.text());
        throw new Error(`Gemini HTTP ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

async function callClaude(apiKey: string, model: string, req: AIRequest): Promise<string> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
            model,
            max_tokens: 4096,
            system: req.systemPrompt,
            messages: [{ role: 'user', content: req.userPrompt }],
        }),
    });

    if (!res.ok) {
        const errText = redactSecrets(await res.text());
        throw new Error(`Claude HTTP ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as {
        content?: Array<{ type?: string; text?: string }>;
    };
    return data.content?.find((c) => c.type === 'text')?.text?.trim() || '';
}

function callOpenCode(req: AIRequest, model?: string): AIResponse {
    const tempFile = path.join(os.tmpdir(), `pw-ai-prompt-${Date.now()}.md`);
    const combinedPrompt = `${req.systemPrompt}\n\n---\n\n${req.userPrompt}`;
    fs.writeFileSync(tempFile, combinedPrompt, 'utf8');

    try {
        const args = ['run', '--archived', '--file', tempFile];
        const chosenModel = model || process.env.OPENCODE_MODEL;
        if (chosenModel) {
            args.push('--model', chosenModel);
        }

        const output = execFileSync('opencode', args, {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            timeout: 120000,
        });

        return {
            provider: 'opencode',
            model: chosenModel || 'opencode-default',
            content: redactSecrets(output.trim()),
            offlineFallback: false,
        };
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return offlineResponse('opencode', `OpenCode CLI unavailable (${redactSecrets(msg)})`, req.userPrompt);
    } finally {
        if (fs.existsSync(tempFile)) {
            fs.unlinkSync(tempFile);
        }
    }
}

export async function invokeAI(req: AIRequest): Promise<AIResponse> {
    const provider = resolveAIProvider();

    if (provider === 'none') {
        return offlineResponse('none', 'AI_PROVIDER=none (deterministic offline mode)', req.userPrompt);
    }

    if (provider === 'opencode') {
        return callOpenCode(req, req.model);
    }

    try {
        if (provider === 'openai') {
            const key = process.env.OPENAI_API_KEY;
            if (!key) return offlineResponse('openai', 'OPENAI_API_KEY is not set', req.userPrompt);
            const model = req.model || process.env.OPENAI_MODEL || 'gpt-4o-mini';
            const content = await callOpenAIStyle('https://api.openai.com/v1/chat/completions', key, model, req);
            return { provider, model, content: redactSecrets(content), offlineFallback: false };
        }

        if (provider === 'openrouter') {
            const key = process.env.OPENROUTER_API_KEY;
            if (!key) return offlineResponse('openrouter', 'OPENROUTER_API_KEY is not set', req.userPrompt);
            const model = req.model || process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
            const content = await callOpenAIStyle('https://openrouter.ai/api/v1/chat/completions', key, model, req);
            return { provider, model, content: redactSecrets(content), offlineFallback: false };
        }

        if (provider === 'local') {
            const baseUrl = (process.env.LOCAL_AI_BASE_URL || 'http://localhost:11434/v1').replace(/\/$/, '');
            const model = req.model || process.env.LOCAL_AI_MODEL || 'qwen2.5-coder:7b';
            const content = await callOpenAIStyle(`${baseUrl}/chat/completions`, undefined, model, req);
            return { provider, model, content: redactSecrets(content), offlineFallback: false };
        }

        if (provider === 'gemini') {
            const key = process.env.GEMINI_API_KEY;
            if (!key) return offlineResponse('gemini', 'GEMINI_API_KEY is not set', req.userPrompt);
            const model = req.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
            const content = await callGemini(key, model, req);
            return { provider, model, content: redactSecrets(content), offlineFallback: false };
        }

        if (provider === 'claude') {
            const key = process.env.ANTHROPIC_API_KEY;
            if (!key) return offlineResponse('claude', 'ANTHROPIC_API_KEY is not set', req.userPrompt);
            const model = req.model || process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-latest';
            const content = await callClaude(key, model, req);
            return { provider, model, content: redactSecrets(content), offlineFallback: false };
        }
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return offlineResponse(provider, `Provider call failed (${redactSecrets(msg)})`, req.userPrompt);
    }

    return offlineResponse(provider, 'Unsupported provider fallback', req.userPrompt);
}

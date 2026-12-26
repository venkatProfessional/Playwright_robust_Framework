import * as fs from 'fs';
import * as path from 'path';
import { invokeAI, AIResponse } from './ai-provider';

export interface AgentRunOptions {
    role: string;
    task: string;
    skills?: string[];
    promptTemplate?: string;
    rootDir?: string;
}

export interface AgentContextBundle {
    role: string;
    systemPrompt: string;
    loadedFiles: string[];
}

function readIfExists(filePath: string): string | null {
    if (!fs.existsSync(filePath)) {
        return null;
    }
    return fs.readFileSync(filePath, 'utf8');
}

export function buildAgentContext(options: AgentRunOptions): AgentContextBundle {
    const rootDir = options.rootDir || process.cwd();
    const sections: string[] = [];
    const loadedFiles: string[] = [];

    const agentsMdPath = path.join(rootDir, 'AGENTS.md');
    const agentsMd = readIfExists(agentsMdPath);
    if (agentsMd) {
        sections.push(`# Central Constitution (AGENTS.md)\n${agentsMd}`);
        loadedFiles.push('AGENTS.md');
    }

    const rolePath = path.join(rootDir, 'agents', `${options.role}.agent.md`);
    const roleContent = readIfExists(rolePath);
    if (roleContent) {
        sections.push(`# Agent Role (${options.role})\n${roleContent}`);
        loadedFiles.push(`agents/${options.role}.agent.md`);
    }

    for (const skill of options.skills || []) {
        const skillFile = skill.endsWith('.skill.md') ? skill : `${skill}.skill.md`;
        const skillPath = path.join(rootDir, 'skills', skillFile);
        const skillContent = readIfExists(skillPath);
        if (skillContent) {
            sections.push(`# Skill (${skillFile})\n${skillContent}`);
            loadedFiles.push(`skills/${skillFile}`);
        }
    }

    if (options.promptTemplate) {
        const promptFile = options.promptTemplate.endsWith('.md')
            ? options.promptTemplate
            : `${options.promptTemplate}.v1.md`;
        const promptPath = path.join(rootDir, 'prompts', promptFile);
        const promptContent = readIfExists(promptPath);
        if (promptContent) {
            sections.push(`# Prompt Template (${promptFile})\n${promptContent}`);
            loadedFiles.push(`prompts/${promptFile}`);
        }
    }

    return {
        role: options.role,
        systemPrompt: sections.join('\n\n---\n\n'),
        loadedFiles,
    };
}

export async function runAgent(
    options: AgentRunOptions
): Promise<{ context: AgentContextBundle; response: AIResponse }> {
    const context = buildAgentContext(options);
    const response = await invokeAI({
        systemPrompt: context.systemPrompt,
        userPrompt: options.task,
    });
    return { context, response };
}

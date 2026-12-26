import { runAgent } from './agent-runner';
import { dispatchBrokerTask } from './core-broker';
import { runEvalGate } from './eval-gate';
import { analyzeFailures } from './failure-analyzer';
import {
    runExistingFileNewScenarioWorkflow,
    runExistingTestCaseEditWorkflow,
    runManualTestCaseWorkflow,
    runSingleScenarioWorkflow,
} from './scenario-orchestrator';
import { suggestLocatorImprovements } from './self-healer';

async function main(): Promise<void> {
    const [, , command, ...rest] = process.argv;

    switch (command) {
        case 'gate': {
            const result = runEvalGate();
            console.log(JSON.stringify(result, null, 2));
            process.exit(result.passed ? 0 : 1);
            break;
        }
        case 'scenario': {
            const scenario = rest.join(' ');
            if (!scenario) {
                console.error('Usage: tsx lib/ai/cli.ts scenario "<exact testing scenario>"');
                process.exit(1);
            }
            const res = await runSingleScenarioWorkflow(scenario);
            console.log(JSON.stringify(res, null, 2));
            process.exit(res.evalGate.passed ? 0 : 1);
            break;
        }
        case 'testcase': {
            const testCaseId = rest[0];
            if (!testCaseId) {
                console.error('Usage: tsx lib/ai/cli.ts testcase <TestCaseID>');
                process.exit(1);
            }
            const res = await runManualTestCaseWorkflow(testCaseId);
            console.log(JSON.stringify(res, null, 2));
            process.exit(res.evalGate.passed ? 0 : 1);
            break;
        }
        case 'existing': {
            const testCaseId = rest[0];
            const instructions = rest.slice(1).join(' ');
            if (!testCaseId) {
                console.error('Usage: tsx lib/ai/cli.ts existing <TestCaseID> [instructions]');
                process.exit(1);
            }
            const res = await runExistingTestCaseEditWorkflow(testCaseId, instructions);
            console.log(JSON.stringify(res, null, 2));
            process.exit(res.evalGate.passed ? 0 : 1);
            break;
        }
        case 'existing-new': {
            const baseId = rest[0];
            const newScenario = rest.slice(1).join(' ');
            if (!baseId || !newScenario) {
                console.error('Usage: tsx lib/ai/cli.ts existing-new <TestCaseID> "<new scenario>"');
                process.exit(1);
            }
            const res = await runExistingFileNewScenarioWorkflow(baseId, newScenario);
            console.log(JSON.stringify(res, null, 2));
            process.exit(res.evalGate.passed ? 0 : 1);
            break;
        }
        case 'plan': {
            const task = rest.join(' ') || 'Plan test coverage for existing framework';
            const res = await runAgent({
                role: 'test-planner',
                task,
                skills: ['atomic-tests', 'fixtures'],
                promptTemplate: 'new-test-from-story',
            });
            console.log(res.response.content);
            break;
        }
        case 'generate': {
            const task = rest.join(' ') || 'Generate Playwright test reusing existing fixtures';
            const res = await runAgent({
                role: 'test-generator',
                task,
                skills: ['pages', 'fixtures', 'assertions', 'atomic-tests', 'datafactory'],
                promptTemplate: 'new-test-from-story',
            });
            console.log(res.response.content);
            break;
        }
        case 'analyze': {
            const report = analyzeFailures();
            console.log(JSON.stringify(report, null, 2));
            break;
        }
        case 'heal': {
            const suggestions = suggestLocatorImprovements();
            console.log(JSON.stringify({ suggestions }, null, 2));
            break;
        }
        case 'review': {
            const task = rest.join(' ') || 'Review recent changes against AGENTS.md and skills';
            const res = await runAgent({
                role: 'code-reviewer',
                task,
                skills: ['assertions', 'pages', 'atomic-tests'],
            });
            console.log(res.response.content);
            break;
        }
        case 'broker': {
            const role = rest[0] || 'test-planner';
            const task = rest.slice(1).join(' ') || 'Verify existing framework integration';
            const result = await dispatchBrokerTask({ role, task });
            console.log(JSON.stringify(result, null, 2));
            process.exit(result.evalGate.passed ? 0 : 1);
            break;
        }
        default: {
            console.log(
                'Usage: tsx lib/ai/cli.ts <scenario|testcase|plan|generate|analyze|heal|review|broker|gate> [args...]'
            );
            process.exit(1);
        }
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});

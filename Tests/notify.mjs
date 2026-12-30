import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

export function runNotifyChecks() {
  const script = resolve('bin/mochi-notify');
  const tmp = mkdtempSync(join(tmpdir(), 'mochi-notify-'));
  const inbox = join(tmp, 'Inbox');
  const env = {...process.env, HOME: tmp, MOCHI_INBOX: inbox};
  const run = (args, opts = {}) => spawnSync(
    '/usr/bin/python3', [script, ...args],
    {env: {...env, ...(opts.env || {})}, input: opts.input, cwd: opts.cwd, encoding: 'utf8'});
  const pending = () => join(inbox, 'pending');
  const drain = () => {
    const dir = pending();
    if (!existsSync(dir)) return [];
    return readdirSync(dir).filter(n => !n.startsWith('.')).sort().map(n => {
      const file = join(dir, n);
      const data = JSON.parse(readFileSync(file, 'utf8'));
      rmSync(file);
      return data;
    });
  };
  const one = () => {
    const list = drain();
    assert.ok(list.length >= 1, 'no inbox event written');
    return list[list.length - 1];
  };
  try {
    let r = run(['send', 'claude', 'done', '重构完成，测试全部通过', '--session', 's-1', '--title', '重构', '--cwd', '/tmp']);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(statSync(inbox).mode & 0o777, 0o700);
    assert.equal(statSync(pending()).mode & 0o777, 0o700);
    const files = readdirSync(pending()).filter(n => !n.startsWith('.'));
    assert.equal(files.length, 1);
    assert.equal(statSync(join(pending(), files[0])).mode & 0o777, 0o600);
    let e = one();
    assert.deepEqual(
      {v: e.v, agent: e.agent, event: e.event, session: e.session, title: e.title, message: e.message, cwd: e.cwd},
      {v: 1, agent: 'claude', event: 'done', session: 's-1', title: '重构', message: '重构完成，测试全部通过', cwd: '/tmp'});

    const transcript = join(tmp, 'transcript.jsonl');
    writeFileSync(transcript, [
      JSON.stringify({type: 'user', message: {content: 'do'}}),
      JSON.stringify({type: 'assistant', message: {content: [{type: 'text', text: '旧回复'}]}}),
      JSON.stringify({type: 'assistant', isSidechain: true, message: {content: [{type: 'text', text: '旁支'}]}}),
      JSON.stringify({type: 'assistant', message: {content: [{type: 'text', text: '最终结果'}, {type: 'tool_use'}]}}),
    ].join('\n') + '\n');
    r = run(['hook', 'claude'], {input: JSON.stringify({
      hook_event_name: 'Stop', session_id: 'c-9', transcript_path: transcript, cwd: '/Users/demo/project'})});
    assert.equal(r.status, 0);
    e = one();
    assert.equal(e.agent, 'claude');
    assert.equal(e.event, 'done');
    assert.equal(e.message, '最终结果');
    assert.equal(e.session, 'c-9');
    assert.equal(e.cwd, '/Users/demo/project');

    r = run(['hook', 'claude'], {input: JSON.stringify({
      hook_event_name: 'Stop', session_id: 'c-9', last_assistant_message: '直接给出的结论'})});
    assert.equal(one().message, '直接给出的结论');

    r = run(['hook', 'claude'], {input: JSON.stringify({
      hook_event_name: 'Notification', notification_type: 'permission_prompt',
      message: 'Claude needs your permission to use Bash', session_id: 'c-9', cwd: '/Users/demo/project'})});
    e = one();
    assert.equal(e.event, 'needs-input');
    assert.ok(e.message.includes('permission'));

    run(['hook', 'claude'], {input: JSON.stringify({
      hook_event_name: 'Notification', notification_type: 'idle_prompt', message: 'done', session_id: 'c-9'})});
    assert.equal(drain().length, 0);

    r = run(['hook', 'claude'], {input: JSON.stringify({
      hook_event_name: 'Stop', session_id: 'c-9', transcript_path: transcript, cwd: '/tmp'}),
      env: {MOCHI_NOTIFY_SILENT: '1'}});
    assert.equal(r.status, 0);
    assert.equal(drain().length, 0);

    assert.equal(run(['hook', 'claude'], {input: 'not json'}).status, 0);
    assert.equal(drain().length, 0);

    r = run(['hook', 'codex', JSON.stringify({
      type: 'agent-turn-complete', 'thread-id': 't-7', 'turn-id': 'u-1', cwd: '/tmp/proj',
      'input-messages': ['hi'], 'last-assistant-message': 'Codex 完成'})]);
    assert.equal(r.status, 0);
    e = one();
    assert.equal(e.agent, 'codex');
    assert.equal(e.event, 'done');
    assert.equal(e.message, 'Codex 完成');
    assert.equal(e.session, 't-7');

    r = run(['hook', 'siada'], {input: JSON.stringify({hook_event_name: 'Stop', tool_input: {}}), cwd: tmp});
    e = one();
    assert.equal(e.agent, 'siada');
    assert.equal(e.event, 'done');
    assert.equal(e.cwd, realpathSync(tmp));

    r = run(['hook', 'siada'], {input: JSON.stringify({hook_event_name: 'OnError'})});
    e = one();
    assert.equal(e.event, 'error');
    assert.ok(e.message.length > 0);

    r = run(['hook', 'hermes'], {input: JSON.stringify({
      hook_event_name: 'post_llm_call', session_id: 'h-3',
      assistant_response: '重构完成了，测试全部通过。', user_message: 'x'})});
    e = one();
    assert.equal(e.agent, 'hermes');
    assert.equal(e.event, 'done');
    assert.equal(e.message, '重构完成了，测试全部通过。');
    assert.equal(e.session, 'h-3');
    run(['hook', 'hermes'], {input: JSON.stringify({
      hook_event_name: 'post_llm_call', session_id: 'h-4', assistant_response: '(empty)', user_message: 'x'})});
    assert.equal(one().message, '');

    mkdirSync(join(tmp, '.claude'));
    const original = {model: 'x', hooks: {
      Stop: [{hooks: [{type: 'command', command: 'echo keep', timeout: 5}]}],
      PreToolUse: [{hooks: [{type: 'command', command: 'echo pre'}]}],
    }};
    writeFileSync(join(tmp, '.claude/settings.json'), JSON.stringify(original, null, 2));
    r = run(['setup', 'claude']);
    assert.equal(r.status, 0, r.stderr);
    const staged = join(tmp, 'Library/Application Support/MochiDock/bin/mochi-notify');
    assert.ok(existsSync(staged));
    assert.equal(statSync(staged).mode & 0o777, 0o700);
    const settingsPath = join(tmp, '.claude/settings.json');
    let settings = JSON.parse(readFileSync(settingsPath, 'utf8'));
    assert.equal(settings.model, 'x');
    assert.equal(settings.hooks.Stop.length, 2);
    assert.equal(settings.hooks.Stop[0].hooks[0].command, 'echo keep');
    assert.ok(settings.hooks.Stop[1].hooks[0].command.includes(staged));
    assert.ok(settings.hooks.Stop[1].hooks[0].command.endsWith('hook claude'));
    assert.equal(settings.hooks.Notification.length, 1);
    assert.deepEqual(settings.hooks.PreToolUse, original.hooks.PreToolUse);
    assert.ok(existsSync(settingsPath + '.bak-mochidock'));
    assert.equal(run(['setup', 'claude']).status, 0);
    settings = JSON.parse(readFileSync(settingsPath, 'utf8'));
    assert.equal(settings.hooks.Stop.length, 2);
    assert.deepEqual(JSON.parse(readFileSync(settingsPath + '.bak-mochidock', 'utf8')), original);

    r = run(['status', '--json']);
    assert.equal(r.status, 0);
    const status = JSON.parse(r.stdout);
    assert.equal(status.agents.find(a => a.id === 'claude').configured, true);
    assert.equal(status.agents.find(a => a.id === 'claude').reply, true);
    assert.equal(status.agents.find(a => a.id === 'codex').reply, false);
    assert.equal(status.agents.some(a => a.id === 'siada'), false);

    const stagedCommand = settings.hooks.Stop[1].hooks[0].command;
    r = spawnSync('/bin/sh', ['-c', stagedCommand], {
      env, input: JSON.stringify({hook_event_name: 'Stop', session_id: 'stage-1', transcript_path: transcript, cwd: '/tmp'}), encoding: 'utf8'});
    assert.equal(r.status, 0);
    e = one();
    assert.equal(e.agent, 'claude');
    assert.equal(e.session, 'stage-1');
    assert.equal(e.message, '最终结果');

    r = run(['unsetup', 'claude']);
    assert.equal(r.status, 0);
    settings = JSON.parse(readFileSync(settingsPath, 'utf8'));
    assert.deepEqual(settings.hooks, original.hooks);
    assert.ok(existsSync(settingsPath + '.bak-mochidock'));

    r = run(['hook', 'qoder'], {input: JSON.stringify({
      hook_event_name: 'Stop', session_id: 'q-1', last_assistant_message: 'Qoder 完成', cwd: '/tmp/q'})});
    e = one();
    assert.equal(e.agent, 'qoder');
    assert.equal(e.event, 'done');
    assert.equal(e.message, 'Qoder 完成');
    assert.equal(e.session, 'q-1');
    assert.equal(e.cwd, '/tmp/q');

    r = run(['hook', 'qoder'], {input: JSON.stringify({
      hook_event_name: 'Notification', notification_type: 'permission_prompt',
      message: 'Qoder needs your permission to use Bash', session_id: 'q-1'})});
    e = one();
    assert.equal(e.agent, 'qoder');
    assert.equal(e.event, 'needs-input');
    assert.ok(e.message.includes('permission'));

    run(['hook', 'qoder'], {input: JSON.stringify({
      hook_event_name: 'Notification', notification_type: 'idle_prompt', message: 'done', session_id: 'q-1'})});
    assert.equal(drain().length, 0);

    r = run(['hook', 'qoder'], {input: JSON.stringify({
      hook_event_name: 'StopFailure', session_id: 'q-1', error: 'model unavailable'})});
    e = one();
    assert.equal(e.event, 'error');
    assert.equal(e.message, 'model unavailable');

    mkdirSync(join(tmp, '.qoder'), {recursive: true});
    const qoderPath = join(tmp, '.qoder/settings.json');
    const qoderOriginal = {enabledPlugins: {'qoder-context@qoderapp-bundler': true}, hooks: {
      Stop: [{hooks: [{type: 'command', command: 'echo keep', timeout: 5}]}],
    }};
    writeFileSync(qoderPath, JSON.stringify(qoderOriginal, null, 2));
    r = run(['setup', 'qoder']);
    assert.equal(r.status, 0, r.stderr);
    let qoderSettings = JSON.parse(readFileSync(qoderPath, 'utf8'));
    assert.deepEqual(qoderSettings.enabledPlugins, qoderOriginal.enabledPlugins);
    assert.equal(qoderSettings.hooks.Stop.length, 2);
    assert.equal(qoderSettings.hooks.Stop[0].hooks[0].command, 'echo keep');
    assert.ok(qoderSettings.hooks.Stop[1].hooks[0].command.includes(staged));
    assert.ok(qoderSettings.hooks.Stop[1].hooks[0].command.endsWith('hook qoder'));
    assert.equal(qoderSettings.hooks.Notification.length, 1);
    assert.ok(existsSync(qoderPath + '.bak-mochidock'));
    assert.deepEqual(JSON.parse(readFileSync(qoderPath + '.bak-mochidock', 'utf8')), qoderOriginal);
    assert.equal(run(['setup', 'qoder']).status, 0);
    qoderSettings = JSON.parse(readFileSync(qoderPath, 'utf8'));
    assert.equal(qoderSettings.hooks.Stop.length, 2);
    const qoderStatus = JSON.parse(run(['status', '--json']).stdout).agents.find(a => a.id === 'qoder');
    assert.equal(qoderStatus.configured, true);
    assert.equal(qoderStatus.reply, false);
    r = spawnSync('/bin/sh', ['-c', qoderSettings.hooks.Stop[1].hooks[0].command], {
      env, input: JSON.stringify({
        hook_event_name: 'Stop', session_id: 'q-2', last_assistant_message: 'Qoder 交给桌宠的结论', cwd: '/tmp/q'}),
      encoding: 'utf8'});
    assert.equal(r.status, 0);
    e = one();
    assert.equal(e.agent, 'qoder');
    assert.equal(e.event, 'done');
    assert.equal(e.session, 'q-2');
    assert.equal(e.message, 'Qoder 交给桌宠的结论');
    assert.equal(e.cwd, '/tmp/q');
    assert.equal(run(['unsetup', 'qoder']).status, 0);
    qoderSettings = JSON.parse(readFileSync(qoderPath, 'utf8'));
    assert.deepEqual(qoderSettings, qoderOriginal);

    mkdirSync(join(tmp, '.codex'), {recursive: true});
    const codexPath = join(tmp, '.codex/config.toml');
    const codexOriginal = 'model = "demo"\n[tui]\nnotify = ["not-top"]\n';
    writeFileSync(codexPath, codexOriginal);
    r = run(['setup', 'codex']);
    assert.equal(r.status, 0, r.stderr);
    let codex = readFileSync(codexPath, 'utf8');
    assert.ok(codex.includes('[tui]\nnotify = ["not-top"]\n'));
    const top = codex.slice(0, codex.indexOf('[tui]'));
    assert.equal(top.split('\n').filter(line => /^\s*notify\s*=/.test(line)).length, 1);
    assert.ok(top.includes('mochi-notify') && top.includes('hook') && top.includes('codex'));
    assert.ok(existsSync(codexPath + '.bak-mochidock'));
    assert.equal(run(['setup', 'codex']).status, 0);
    assert.equal(readFileSync(codexPath, 'utf8'), codex);
    assert.equal(run(['unsetup', 'codex']).status, 0);
    codex = readFileSync(codexPath, 'utf8');
    assert.ok(!codex.slice(0, codex.indexOf('[tui]')).includes('notify'));
    assert.ok(codex.includes('[tui]\nnotify = ["not-top"]\n'));

    const siadaHookDir = join(tmp, 'Documents/Siada/Hooks');
    mkdirSync(siadaHookDir, {recursive: true});
    const userCompleteSh = join(siadaHookDir, 'TaskComplete.sh');
    const userErrorSh = join(siadaHookDir, 'TaskError.sh');
    const legacyCompleteBash = join(siadaHookDir, 'TaskComplete.bash');
    const legacyErrorBash = join(siadaHookDir, 'TaskError.bash');
    writeFileSync(userCompleteSh, '#!/bin/bash\necho user hook\n');
    writeFileSync(userErrorSh, '#!/bin/bash\necho user error hook\n');
    writeFileSync(legacyCompleteBash, '#!/bin/bash\n# mochi-notify siada hook\nexec /bin/true\n');
    writeFileSync(legacyErrorBash, '#!/bin/bash\n# mochi-notify siada hook\nexec /bin/true\n');

    r = run(['setup', 'siada']);
    assert.equal(r.status, 0, r.stderr);
    const plugin = join(tmp, '.siada-cli/plugins/mochi-notify');
    const manifest = JSON.parse(readFileSync(join(plugin, '.claude-plugin/plugin.json'), 'utf8'));
    assert.equal(manifest.name, 'mochi-notify');
    assert.equal(manifest.hooks, 'hooks/hooks.json');
    const siadaCliHooks = JSON.parse(readFileSync(join(plugin, 'hooks/hooks.json'), 'utf8'));
    assert.ok(siadaCliHooks.hooks.Stop[0].hooks[0].command.endsWith('hook siada'));
    assert.ok(siadaCliHooks.hooks.OnError[0].hooks[0].command.endsWith('hook siada'));
    const completeHook = join(siadaHookDir, 'TaskComplete');
    assert.ok(readFileSync(completeHook, 'utf8').includes(staged));
    assert.ok(readFileSync(completeHook, 'utf8').includes('hook siada'));
    assert.equal(statSync(completeHook).mode & 0o777, 0o755);
    assert.ok(!existsSync(legacyCompleteBash));
    assert.ok(!existsSync(legacyErrorBash));
    assert.ok(!existsSync(join(siadaHookDir, 'TaskError')));
    assert.equal(readFileSync(userCompleteSh, 'utf8'), '#!/bin/bash\necho user hook\n');
    assert.equal(readFileSync(userErrorSh, 'utf8'), '#!/bin/bash\necho user error hook\n');
    assert.equal(JSON.parse(run(['status', '--json']).stdout).agents.find(a => a.id === 'siada').configured, true);
    assert.equal(run(['setup', 'siada']).status, 0);
    r = spawnSync(completeHook, [], {
      env,
      input: JSON.stringify({
        clineVersion: '0.4.11', hookName: 'TaskComplete', timestamp: '1760000000000',
        workspaceRoots: ['/tmp/siada-ws'], userId: 'u', taskId: 'siada-task-1',
        taskComplete: {taskMetadata: {taskId: 'siada-task-1', ulid: '', initialTask: '', result: 'Siada VS Code 任务完成了'}},
        model: {provider: 'unknown', slug: 'unknown'},
      }),
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), '{"cancel":false}');
    e = one();
    assert.equal(e.agent, 'siada');
    assert.equal(e.event, 'done');
    assert.equal(e.message, 'Siada VS Code 任务完成了');
    assert.equal(e.session, 'siada-task-1');
    assert.equal(e.cwd, '/tmp/siada-ws');
    r = spawnSync(completeHook, [], {
      env,
      input: JSON.stringify({
        hookName: 'TaskCancel', taskId: 'siada-task-2', workspaceRoots: ['/tmp/siada-ws'],
        taskCancel: {taskMetadata: {taskId: 'siada-task-2', ulid: '', initialTask: '', completionStatus: 'cancelled'}},
      }),
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(drain().length, 0);
    assert.equal(run(['unsetup', 'siada']).status, 0);
    assert.ok(!existsSync(plugin));
    assert.ok(!existsSync(completeHook));
    assert.equal(readFileSync(userCompleteSh, 'utf8'), '#!/bin/bash\necho user hook\n');
    assert.equal(readFileSync(userErrorSh, 'utf8'), '#!/bin/bash\necho user error hook\n');
    assert.equal(JSON.parse(run(['status', '--json']).stdout).agents.some(a => a.id === 'siada'), false);

    writeFileSync(completeHook, '#!/bin/bash\necho custom\n', {mode: 0o755});
    r = run(['setup', 'siada']);
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes('未覆盖'));
    assert.equal(readFileSync(completeHook, 'utf8'), '#!/bin/bash\necho custom\n');
    assert.ok(!existsSync(plugin));
    rmSync(completeHook);
    assert.equal(JSON.parse(run(['status', '--json']).stdout).agents.some(a => a.id === 'siada'), false);

    r = run(['setup', 'hermes']);
    assert.equal(r.status, 0, r.stderr);
    const hermes = join(tmp, '.hermes/plugins/mochi-notify');
    assert.ok(readFileSync(join(hermes, 'plugin.yaml'), 'utf8').includes('post_llm_call'));
    assert.equal(JSON.parse(run(['status', '--json']).stdout).agents.find(a => a.id === 'hermes').configured, true);
    const fake = `
import importlib.util
spec = importlib.util.spec_from_file_location("mochi_plugin", ${JSON.stringify(join(hermes, '__init__.py'))})
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
hooks = {}
class Ctx:
    def register_hook(self, name, cb):
        hooks[name] = cb
mod.register(Ctx())
hooks["post_llm_call"](session_id="h-5", user_message="x", assistant_response="Hermes 回答")
`;
    r = spawnSync('/usr/bin/python3', ['-c', fake], {env, encoding: 'utf8'});
    assert.equal(r.status, 0, r.stderr);
    e = one();
    assert.equal(e.agent, 'hermes');
    assert.equal(e.session, 'h-5');
    assert.equal(e.message, 'Hermes 回答');
    r = spawnSync('/usr/bin/python3', ['-c', fake], {env: {...env, MOCHI_NOTIFY_SILENT: '1'}, encoding: 'utf8'});
    assert.equal(r.status, 0);
    assert.equal(drain().length, 0);
    assert.equal(run(['unsetup', 'hermes']).status, 0);
    assert.ok(!existsSync(hermes));

    r = run(['unsetup', 'claude']);
    assert.equal(r.status, 0);
    assert.equal(run(['status', '--json']).status, 0);
    console.log('mochi-notify: inbox permissions, hooks, setup and unsetup OK');
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

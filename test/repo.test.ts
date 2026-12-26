import assert from 'node:assert/strict'
import { execFile, execFileSync, spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import path from 'node:path'
import { test } from 'node:test'

import { checkSkill } from '../plugins/builders/skills/create-skill/scripts/check-skill.mts'
import { findRules, readRules } from '../plugins/code-quality/skills/git-guardrails/scripts/guard-git.mts'
import { readPlugins, root, vendor } from '../scripts/lib.ts'

const plugins = readPlugins()
// the skills run their scripts with bun, or with node
const runtimes = [process.execPath, ...(spawnSync('bun', ['--version']).status === 0 ? ['bun'] : [])]
const start = (runtime: string, file: string, ...args: string[]) =>
    spawnSync(runtime, [path.join(root, file), ...args], { encoding: 'utf8' })
const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
        const full = path.join(dir, item.name)
        return item.isDirectory() ? walk(full) : [full]
    })

test('the marketplace file is up to date', () => {
    execFileSync(process.execPath, [path.join(root, 'scripts/build.ts'), '--check'])
})

test('each plugin has what the marketplace shows', () => {
    for (const { name, manifest, december, mcpServers, skills } of plugins) {
        assert.equal(manifest.name, name)
        assert.match(manifest.version, /^\d+\.\d+\.\d+$/, name)
        assert.ok(manifest.description && manifest.description.length <= 40, `${name}: at most 40 characters`)
        assert.ok(manifest.author?.name, `${name}: author`)
        assert.ok(december.title && december.category, `${name}: title and category`)
        assert.ok(skills.length > 0 || Object.keys(mcpServers).length > 0, `${name} adds nothing`)
    }
})

test('each secret that a server reads is in the plugin', () => {
    for (const { name, december, mcpServers } of plugins) {
        const secrets = (december.secrets ?? []).map((secret) => secret.name)
        for (const [, secret = ''] of JSON.stringify(mcpServers).matchAll(/\$\{([A-Z0-9_]+)\}/g)) {
            assert.ok(secrets.includes(secret), `${name} reads ${secret}`)
        }
    }
})

test('a server with a browser sign-in is hosted, and has no key', () => {
    for (const { name, december, mcpServers } of plugins) {
        const servers = december.signIn ?? []
        assert.ok(servers.length <= 1, `${name}: one sign-in for each plugin`)
        for (const server of servers) {
            const config = mcpServers[server] as { type?: string; url?: string; headers?: unknown } | undefined
            assert.equal(config?.type, 'http', `${name}: ${server}`)
            assert.match(config?.url ?? '', /^https:\/\//, `${name}: ${server}`)
            assert.equal(config?.headers, undefined, `${name}: ${server}`)
        }
    }
})

test('our skills follow the format, with no warnings', () => {
    for (const { skills } of plugins) {
        for (const skill of skills.filter((item) => item.dir && !item.from)) {
            const { errors, warnings } = checkSkill(skill.dir!)
            assert.deepEqual([...errors, ...warnings], [], skill.dir)
        }
    }
})

test('copied skills load: a name, a description, no link out of the folder', () => {
    for (const { skills } of plugins) {
        for (const skill of skills.filter((item) => item.from)) {
            assert.equal(skill.name, path.basename(skill.dir!))
            assert.ok(skill.description.length > 0 && skill.description.length <= 1024, skill.name)
            for (const file of walk(skill.dir!)) assert.ok(!fs.lstatSync(file).isSymbolicLink(), file)
        }
    }
})

test('no two plugins of ours have a skill with the same name', () => {
    const seen = new Map<string, string>()
    for (const { name, skills } of plugins) {
        for (const skill of skills.filter((item) => item.dir)) {
            assert.ok(!seen.has(skill.name), `${skill.name} is in ${seen.get(skill.name)} and ${name}`)
            seen.set(skill.name, name)
        }
    }
})

test('the core plugin has only single files: December keeps it in the program', () => {
    const core = plugins.find((plugin) => plugin.name === 'december')
    assert.ok(core)
    for (const skill of core.skills) assert.deepEqual(fs.readdirSync(skill.dir!), ['SKILL.md'])
})

test('each copied repository has its licence next to its skills', () => {
    for (const item of vendor().copied) {
        assert.match(item.sha, /^[0-9a-f]{40}$/)
        const shared = path.join(root, 'plugins', item.plugin, 'licenses', `${item.repo.replace('/', '-')}.txt`)
        for (const skill of item.skills) {
            const own = path.join(root, 'plugins', item.plugin, 'skills', path.basename(skill), 'LICENSE.txt')
            assert.ok(fs.existsSync(shared) || fs.existsSync(own), `${item.repo}: ${skill}`)
        }
    }
})

test('the code of this repository is TypeScript', () => {
    const files = ['scripts', 'test', 'plugins'].flatMap((dir) => walk(path.join(root, dir)))
    assert.deepEqual(files.filter((file) => /\.(py|c?js|mjs|jsx)$/.test(file)), [])
})

test('the guide names only skills and plugins that are here', () => {
    const guide = fs.readFileSync(path.join(root, 'plugins/december/skills/using-december-skills/SKILL.md'), 'utf8')
    const where = new Map(plugins.flatMap(({ name, skills }) => skills.filter((skill) => skill.dir).map((skill) => [skill.name, name] as const)))
    let rows = 0
    for (const line of guide.split('\n').filter((text) => /^\| .*`/.test(text))) {
        const cells = line.split('|').slice(2, -1)
        const names = (text = '') => [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? '')
        const [plugin] = names(cells[1])
        const inPlugin = plugins.some((item) => item.name === plugin)
        for (const skill of [...names(cells[0]), ...(inPlugin ? [] : names(cells[1]))]) {
            assert.equal(where.get(skill), inPlugin ? plugin : 'december', skill)
            rows++
        }
    }
    assert.ok(rows > 20, `${rows} names`)
})

test('git-guardrails finds the commands that destroy work', () => {
    const bad: [string, string][] = [
        ['git push --force', 'force-push'],
        ['git push -f origin main', 'force-push'],
        ['git push -uf origin main', 'force-push'],
        ['git push origin +main', 'force-push'],
        ['git push --force-with-lease=main origin main', 'force-with-lease'],
        ['git push origin --delete old', 'delete-remote'],
        ['git push origin :old', 'delete-remote'],
        ['git reset --hard HEAD~3', 'reset-hard'],
        ['git -C "my folder" -c user.name=x reset --hard', 'reset-hard'],
        ['cd app && git reset --hard', 'reset-hard'],
        ['npm test || (git reset --hard; echo no)', 'reset-hard'],
        ['if true; then git reset --hard; fi', 'reset-hard'],
        ['git \\\n  reset \\\n  --hard', 'reset-hard'],
        ['echo ok\ngit reset --hard', 'reset-hard'],
        ['sudo GIT_DIR=x /usr/bin/git reset --hard', 'reset-hard'],
        ['timeout 30s git reset "--hard"', 'reset-hard'],
        ['bash -lc "git reset --hard"', 'reset-hard'],
        ['eval "git reset --hard"', 'reset-hard'],
        ['echo "$(git reset --hard)"', 'reset-hard'],
        ['echo `git reset --hard`', 'reset-hard'],
        ['git commit -m "$(cat <<\'EOF\'\nfix it\nEOF\n)" && git reset --hard', 'reset-hard'],
        ['cat <<EOF && git reset --hard\ntext\nEOF', 'reset-hard'],
        ['git clean -fdx', 'clean'],
        ['git clean -d --force', 'clean'],
        ['git checkout .', 'discard'],
        ['git checkout HEAD -- .', 'discard'],
        ['git checkout -f main', 'discard'],
        ['git switch --discard-changes main', 'discard'],
        ['git restore .', 'discard'],
        ['git restore --staged --worktree .', 'discard'],
        ['git branch -D old', 'delete-branch'],
        ['git branch --delete --force old', 'delete-branch'],
        ['git stash drop', 'drop-stash'],
        ['git stash clear', 'drop-stash'],
        ['git branch | grep old | xargs git branch -D', 'delete-branch'],
    ]
    for (const [command, rule] of bad) assert.ok(findRules(command).includes(rule as never), `${rule}: ${command}`)
})

test('git-guardrails lets the other commands run', () => {
    const on = readRules([])
    const good = [
        '',
        'git status',
        'git push -u origin feature --follow-tags',
        'git push origin HEAD:refs/heads/feature 2>&1 | tail -5',
        'git push --dry-run --force',
        'git reset --soft HEAD~1',
        'git reset HEAD -- --hard',
        'git clean -nfd',
        'git checkout -b fix-force',
        'git checkout -- src/one-file.ts',
        'git restore src/one-file.ts',
        'git restore --staged .',
        'git branch -d merged',
        'git stash push -m drop',
        'git stash pop',
        'git commit -m "git reset --hard is bad"',
        "git commit -m 'never git push --force; git clean -f'",
        'git commit -m "$(cat <<\'EOF\'\ndocs: say no to\ngit reset --hard\nEOF\n)"',
        'cat > notes.md <<EOF\ngit push --force\nEOF',
        'grep -rn "git reset --hard" docs',
        'rg git reset --hard',
        'echo git push --force',
        '# git reset --hard',
        'npm run build # then git clean -f',
        'legit reset --hard',
        'git log @{u}..HEAD --format=%H',
        'git log --grep=reset --hard',
    ]
    for (const command of good) assert.deepEqual(findRules(command).filter((rule) => on.has(rule)), [], command)
})

test('git-guardrails: the options change the list', () => {
    assert.ok(!readRules([]).has('push'))
    assert.ok(readRules(['--block', 'push']).has('push'))
    const on = readRules(['--allow', 'force-with-lease', '--allow', 'clean'])
    assert.deepEqual([on.has('force-with-lease'), on.has('clean'), on.has('force-push')], [false, false, true])
    assert.throws(() => readRules(['--allow', 'everything']), /Use --allow or --block/)
    assert.throws(() => readRules(['--allow']), /Use --allow or --block/)
})

const withServer = 'plugins/frontend/skills/test-web-app/scripts/with-server.mts'
const freePort = async () => {
    const server = createServer().listen(0, '127.0.0.1')
    await once(server, 'listening')
    const { port } = server.address() as AddressInfo
    server.close()
    return port
}
const serverAt = (url: string) =>
    `node -e "setTimeout(() => require('http').createServer((q, r) => r.end('hi')).listen(${new URL(url).port}, '127.0.0.1'), 300)"`
const until = async (done: () => boolean | Promise<boolean>) => {
    for (const end = Date.now() + 5000; !(await done()); ) {
        assert.ok(Date.now() < end, 'it did not stop in 5 seconds')
        await new Promise((resolve) => setTimeout(resolve, 50))
    }
}
const gone = (url: string) => until(() => fetch(url).then(() => false, () => true))

for (const runtime of runtimes) {
    const label = path.basename(runtime)

    test(`${label}: contrast gives the numbers of WCAG`, () => {
        const file = 'plugins/frontend/skills/accessibility-check/scripts/contrast.mts'
        assert.match(start(runtime, file, '#000', '#fff').stdout, /^21\.00:1/)
        // 4.478 must not become 4.5
        assert.match(start(runtime, file, '#777777', '#ffffff').stdout, /^4\.47:1\ntext \(4\.5\) +FAIL/)
        assert.equal(start(runtime, file, 'red', '#fff').status, 2)
    })

    test(`${label}: check-skill accepts a good skill and refuses a folder with no SKILL.md`, () => {
        const file = 'plugins/builders/skills/create-skill/scripts/check-skill.mts'
        assert.equal(start(runtime, file, path.join(root, 'plugins/builders/skills/create-skill')).status, 0)
        assert.equal(start(runtime, file, path.join(root, 'plugins')).status, 1)
    })

    test(`${label}: git-guardrails blocks with code 2 and a reason, and says when it cannot check`, () => {
        const hook = (input: string, ...args: string[]) =>
            spawnSync(runtime, [path.join(root, 'plugins/code-quality/skills/git-guardrails/scripts/guard-git.mts'), ...args], { encoding: 'utf8', input })
        const call = (command: string) => JSON.stringify({ tool_name: 'bash', tool_input: { command } })
        const blocked = hook(call('git reset --hard'))
        assert.equal(blocked.status, 2)
        assert.match(blocked.stderr, /reset-hard.*not committed.*let them run it/)
        // the input of the tool as a JSON text
        assert.equal(hook(JSON.stringify({ tool_input: JSON.stringify({ command: 'git clean -fd' }) })).status, 2)
        assert.equal(hook(call('git status')).status, 0)
        assert.equal(hook(JSON.stringify({ tool_input: { path: 'a.ts' } })).status, 0)
        assert.equal(hook(call('git push')).status, 0)
        assert.equal(hook(call('git push'), '--block', 'push').status, 2)
        assert.equal(hook('not json').status, 1)
        assert.equal(hook(call('git status'), '--allow', 'nothing').status, 1)
    })

    test(`${label}: with-server waits for the server, gives the exit code, and stops the server`, async () => {
        const url = `http://127.0.0.1:${await freePort()}`
        const check = `fetch('${url}').then((r) => r.text()).then((t) => process.exit(t === 'hi' ? 3 : 4))`
        const args = ['--start', serverAt(url), '--url', url, '--timeout', '20', '--', process.execPath, '-e', check]
        assert.equal(start(runtime, withServer, ...args).status, 3)
        await gone(url)
    })

    test(`${label}: with-server sees at once that a server stopped`, async () => {
        const url = `http://127.0.0.1:${await freePort()}`
        for (const command of ['exit 4', ...(process.platform === 'win32' ? [] : ['kill -9 $$'])]) {
            const { status, stderr } = start(runtime, withServer, '--start', command, '--url', url, '--timeout', '20', '--', 'true')
            assert.equal(status, 1)
            assert.match(stderr, /A server stopped/)
        }
    })

    test(`${label}: with-server also stops the command when it is stopped`, { skip: process.platform === 'win32' }, async () => {
        const url = `http://127.0.0.1:${await freePort()}`
        const code = `console.log(process.pid); setInterval(() => {}, 1000)`
        const args = ['--start', serverAt(url), '--url', url, '--', process.execPath, '-e', code]
        const child = spawn(runtime, [path.join(root, withServer), ...args], { stdio: ['ignore', 'pipe', 'inherit'] })
        const [first] = (await once(child.stdout, 'data')) as [Buffer]
        const pid = Number(first.toString())
        child.kill('SIGTERM')
        assert.equal((await once(child, 'exit'))[0], 143)
        await until(() => {
            try {
                process.kill(pid, 0)
                return false
            } catch {
                // no such process: it stopped
                return true
            }
        })
        await gone(url)
    })

    test(`${label}: sentry reads an issue and prints the lines of the project first`, async () => {
        const frame = (file: string, inApp: boolean) => ({ filename: file, lineNo: 7, function: 'run', inApp, context: [[7, 'boom()']] })
        const seen: (string | undefined)[][] = []
        const answers: Record<string, unknown> = {
            '/api/0/organizations/acme/shortids/WEB-1/': { groupId: '42' },
            '/api/0/organizations/acme/issues/42/': { shortId: 'WEB-1', title: 'TypeError', status: 'unresolved', userCount: 3, count: '9' },
            '/api/0/organizations/acme/issues/42/events/recommended/': {
                eventID: 'e1',
                entries: [
                    { type: 'breadcrumbs', data: { values: [{ timestamp: 1764590000.5, category: 'ui', message: 'click' }] } },
                    { type: 'exception', data: { values: [{ type: 'TypeError', value: 'x', stacktrace: { frames: [frame('lib.js', false), frame('app.js', true)] } }] } },
                ],
            },
        }
        const server = createServer((request, response) => {
            seen.push([request.method, request.headers.authorization])
            const body = answers[(request.url ?? '').split('?')[0] ?? '']
            response.statusCode = body ? 200 : 404
            response.end(JSON.stringify(body ?? {}))
        })
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
        const env = { ...process.env, SENTRY_AUTH_TOKEN: 't', SENTRY_ORG: 'acme', SENTRY_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}` }
        const file = path.join(root, 'plugins/sentry/skills/fix-sentry-issue/scripts/sentry.mts')
        const run = (...args: string[]) =>
            new Promise<{ code: unknown; stdout: string; stderr: string }>((resolve) => execFile(runtime, [file, ...args], { env }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr })))
        try {
            const shown = await run('show', 'WEB-1')
            assert.equal(shown.code, 0, shown.stderr)
            assert.ok(shown.stdout.indexOf('* app.js:7') < shown.stdout.indexOf('lib.js:7'))
            assert.match(shown.stdout, /> 7 boom\(\)/)
            assert.match(shown.stdout, /2025-12-01 11:53 ui: click/)
            assert.equal((await run('show', '7')).code, 1)
            assert.ok(seen.every(([method, auth]) => method === 'GET' && auth === 'Bearer t'))
        } finally {
            server.close()
        }
    })
}

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import type { AddressInfo } from 'node:net'
import path from 'node:path'
import { test } from 'node:test'

import { checkSkill } from '../plugins/builders/skills/create-skill/scripts/check-skill.mts'
import { readPlugins, root, vendor } from '../scripts/lib.ts'

const plugins = readPlugins()
const node = (file: string, ...args: string[]) => spawnSync(process.execPath, [path.join(root, file), ...args], { encoding: 'utf8' })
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

test('contrast gives the numbers of WCAG', () => {
    const file = 'plugins/frontend/skills/accessibility-check/scripts/contrast.mts'
    assert.match(node(file, '#000', '#fff').stdout, /^21\.00:1/)
    // 4.478 must not become 4.5
    assert.match(node(file, '#777777', '#ffffff').stdout, /^4\.47:1\ntext \(4\.5\) +FAIL/)
    assert.equal(node(file, 'red', '#fff').status, 2)
})

test('with-server waits for the server, gives the exit code, and stops the server', async () => {
    const file = 'plugins/frontend/skills/test-web-app/scripts/with-server.mts'
    const port = 20000 + (process.pid % 20000)
    const url = `http://127.0.0.1:${port}`
    const server = `node -e "setTimeout(() => require('http').createServer((q, r) => r.end('hi')).listen(${port}, '127.0.0.1'), 300)"`
    const check = `fetch('${url}').then((r) => r.text()).then((t) => process.exit(t === 'hi' ? 3 : 4))`
    assert.equal(node(file, '--start', server, '--url', url, '--timeout', '20', '--', process.execPath, '-e', check).status, 3)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await assert.rejects(fetch(url))
    assert.equal(node(file, '--start', 'exit 4', '--url', url, '--timeout', '5', '--', 'true').status, 1)
})

test('sentry reads an issue and prints the lines of the project first', async () => {
    const { createServer } = await import('node:http')
    const { execFile } = await import('node:child_process')
    const frame = (file: string, inApp: boolean) => ({ filename: file, lineNo: 7, function: 'run', inApp, context: [[7, 'boom()']] })
    const seen: (string | undefined)[][] = []
    const answers: Record<string, unknown> = {
        '/api/0/organizations/acme/shortids/WEB-1/': { groupId: '42' },
        '/api/0/organizations/acme/issues/42/': { shortId: 'WEB-1', title: 'TypeError', status: 'unresolved', userCount: 3, count: '9' },
        '/api/0/organizations/acme/issues/42/events/recommended/': {
            eventID: 'e1',
            entries: [{ type: 'exception', data: { values: [{ type: 'TypeError', value: 'x', stacktrace: { frames: [frame('lib.js', false), frame('app.js', true)] } }] } }],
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
        new Promise<{ code: unknown; stdout: string; stderr: string }>((resolve) => execFile(process.execPath, [file, ...args], { env }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr })))
    try {
        const shown = await run('show', 'WEB-1')
        assert.equal(shown.code, 0, shown.stderr)
        assert.ok(shown.stdout.indexOf('* app.js:7') < shown.stdout.indexOf('lib.js:7'))
        assert.match(shown.stdout, /> 7 boom\(\)/)
        assert.equal((await run('show', '7')).code, 1)
        assert.ok(seen.every(([method, auth]) => method === 'GET' && auth === 'Bearer t'))
    } finally {
        server.close()
    }
})

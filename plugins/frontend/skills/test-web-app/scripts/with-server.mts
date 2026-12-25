#!/usr/bin/env bun
// Starts one or more servers, waits until each address answers, runs a command, and stops the
// servers again, also when the command fails.
//
//   bun with-server.mts --start "npm run dev" --url http://localhost:3000 [--timeout 60] -- bun check.ts
import { spawn, type ChildProcess } from 'node:child_process'

const args = process.argv.slice(2)
const split = args.indexOf('--')
const options = split === -1 ? args : args.slice(0, split)
const [program, ...programArgs] = split === -1 ? [] : args.slice(split + 1)
const starts: string[] = []
const urls: string[] = []
let timeout = 60

function usage(problem: string): never {
    console.error(`${problem}\nUsage: with-server.mts --start "<command>" --url <address> [--timeout <seconds>] -- <command>`)
    process.exit(2)
}

for (let i = 0; i < options.length; i += 2) {
    const value = options[i + 1]
    if (value === undefined) usage(`${options[i]} needs a value.`)
    if (options[i] === '--start') starts.push(value)
    else if (options[i] === '--url') urls.push(value)
    else if (options[i] === '--timeout') timeout = Number(value)
    else usage(`Unknown option ${options[i]}.`)
}
if (starts.length === 0 || urls.length === 0) usage('Give --start and --url.')
if (!program) usage('Give a command after --.')
if (!(timeout > 0)) usage('--timeout must be a number of seconds.')

const answers = async (url: string) => {
    try {
        await fetch(url, { signal: AbortSignal.timeout(2000), redirect: 'manual' })
        return true
    } catch {
        // no answer yet
        return false
    }
}

const windows = process.platform === 'win32'
const servers: ChildProcess[] = []
let check: ChildProcess | undefined
// a process that a signal stopped has no exit code
const ended = (child: ChildProcess) => child.exitCode !== null || child.signalCode !== null
let output = ''

const stop = () => {
    if (check && !ended(check)) check.kill('SIGTERM')
    for (const server of servers) {
        if (ended(server) || server.pid === undefined) continue
        try {
            // the whole group: "npm run dev" starts more processes
            if (windows) spawn('taskkill', ['/pid', String(server.pid), '/t', '/f'])
            else process.kill(-server.pid, 'SIGTERM')
        } catch {
            // it stopped by itself
        }
    }
}
const finish = (code: number) => {
    stop()
    process.exit(code)
}
process.on('SIGINT', () => finish(130))
process.on('SIGTERM', () => finish(143))

for (const url of urls) {
    if (await answers(url)) usage(`${url} already answers. Use the server that runs, or another port.`)
}

for (const start of starts) {
    const server = spawn(start, { shell: true, detached: !windows, stdio: ['ignore', 'pipe', 'pipe'] })
    const keep = (chunk: Buffer) => (output = (output + chunk).slice(-4000))
    server.stdout.on('data', keep)
    server.stderr.on('data', keep)
    servers.push(server)
}

const end = Date.now() + timeout * 1000
for (const url of urls) {
    while (!(await answers(url))) {
        const dead = servers.find(ended)
        if (dead || Date.now() > end) {
            console.error(dead ? `A server stopped with ${dead.signalCode ?? `code ${dead.exitCode}`}.` : `${url} did not answer in ${timeout} seconds.`)
            console.error(output)
            finish(1)
        }
        await new Promise((resolve) => setTimeout(resolve, 250))
    }
}

check = spawn(program, programArgs, { stdio: 'inherit', shell: windows })
check.on('error', (error) => {
    console.error(error.message)
    finish(1)
})
check.on('exit', (code) => finish(code ?? 1))

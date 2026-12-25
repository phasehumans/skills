#!/usr/bin/env node
// Gets the skills that other people wrote, at the commits in vendor.json.
//
//   node scripts/vendor.ts            copies them again, at the same commits
//   node scripts/vendor.ts --latest   moves each one to the newest commit first. Read the diff!
//
// "copied" skills are put in the plugin, with the licence of their repository next to them.
// "linked" skills stay in their own repository. December downloads them from there.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import { pluginsDir, readJson, readSkill, root, vendor, writeJson, type Copied, type Manifest } from './lib.ts'

const latest = process.argv.includes('--latest')
const data = vendor()
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-vendor-'))
const run = promisify(execFile)
const git = async (args: string[], cwd?: string) => (await run('git', args, { cwd })).stdout.trim()

// a plugin with newer skills needs a newer version: that is how December offers the update
const bumped = new Set<string>()
const bump = (plugin: string) => {
    if (bumped.has(plugin)) return
    bumped.add(plugin)
    const file = path.join(pluginsDir, plugin, '.december-plugin', 'plugin.json')
    const manifest = readJson<Manifest>(file)
    const [major = 0, minor = 0] = manifest.version.split('.').map(Number)
    writeJson(file, { ...manifest, version: `${major}.${minor + 1}.0` })
}

const folders = (repo: string) =>
    [...data.copied, ...data.linked].filter((item) => item.repo === repo).flatMap((item) => item.skills)

const clones = new Map<string, { dir: string; sha: string }>()
const cloned = (repo: string) => {
    const found = clones.get(repo)
    if (!found) throw new Error(`${repo} is not here.`)
    return found
}
const clone = async ({ repo, sha }: Copied) => {
    const dir = path.join(temp, repo.replace('/', '__'))
    await git(['init', '-q', dir])
    await git(['remote', 'add', 'origin', `https://github.com/${repo}`], dir)
    // only the folders of the skills: some of these repositories are big
    await git(['config', 'remote.origin.promisor', 'true'], dir)
    await git(['config', 'remote.origin.partialclonefilter', 'blob:none'], dir)
    await git(['sparse-checkout', 'set', ...folders(repo)], dir)
    await git(['fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', latest ? 'HEAD' : sha], dir)
    await git(['checkout', '-q', 'FETCH_HEAD'], dir)
    clones.set(repo, { dir, sha: await git(['rev-parse', 'HEAD'], dir) })
}

// what a repository keeps next to a skill for its own work
const skip = (name: string) => name.startsWith('.') || name === 'upstream' || name === 'overlay.yaml'

try {
    const repos = new Map([...data.copied, ...data.linked].map((item) => [item.repo, item]))
    await Promise.all([...repos.values()].map(clone))

    for (const item of data.copied) {
        const { dir, sha } = cloned(item.repo)
        if (item.sha !== sha) bump(item.plugin)
        item.sha = sha
        for (const skill of item.skills) {
            const target = path.join(pluginsDir, item.plugin, 'skills', path.basename(skill))
            fs.rmSync(target, { recursive: true, force: true })
            fs.cpSync(path.join(dir, skill), target, {
                recursive: true,
                filter: (from) => from === path.join(dir, skill) || (!skip(path.basename(from)) && !fs.lstatSync(from).isSymbolicLink()),
            })
        }
        const licence = fs.readdirSync(dir).find((name) => /^licen[cs]e(\.\w+)?$/i.test(name))
        if (!licence) {
            // some have one in each skill
            const bare = item.skills.filter((skill) => !fs.existsSync(path.join(dir, skill, 'LICENSE.txt')))
            if (bare.length) throw new Error(`${item.repo} has no licence for ${bare.join(', ')}.`)
        }
        const licences = path.join(pluginsDir, item.plugin, 'licenses')
        if (licence) {
            fs.mkdirSync(licences, { recursive: true })
            fs.copyFileSync(path.join(dir, licence), path.join(licences, `${item.repo.replace('/', '-')}.txt`))
        }
        console.log(`copied  ${item.repo}@${sha.slice(0, 7)}  ${item.skills.length} skills -> ${item.plugin}`)
    }
    for (const item of data.linked) {
        const { dir, sha } = cloned(item.repo)
        if (item.sha !== sha) bump(item.plugin)
        item.sha = sha
        item.found = item.skills.map((skill) => {
            const { name, description, userOnly } = readSkill(path.join(dir, skill))
            return { name, description, ...(userOnly ? { userOnly } : {}) }
        })
        console.log(`linked  ${item.repo}@${sha.slice(0, 7)}  ${item.skills.length} skills -> ${item.plugin}`)
    }
    writeJson(path.join(root, 'vendor.json'), data)
} finally {
    fs.rmSync(temp, { recursive: true, force: true })
}

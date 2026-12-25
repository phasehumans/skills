#!/usr/bin/env bun
// Checks a skill folder against the Agent Skills format (agentskills.io) and a few habits of
// skills that work. Exit code 1 when something must be fixed.
//
//   bun check-skill.mts path/to/skill
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/** the front matter of a SKILL.md: one line values, and folded (>) or literal (|) blocks */
export const readFrontMatter = (text: string): { fields: Record<string, string>; body: string } | null => {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text)
    if (!match) return null
    const fields: Record<string, string> = {}
    let key = ''
    for (const line of (match[1] ?? '').split(/\r?\n/)) {
        const top = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
        if (top) {
            key = top[1] ?? ''
            const value = (top[2] ?? '').trim()
            fields[key] = /^[>|]-?$/.test(value) ? '' : value.replace(/^(["'])(.*)\1$/, '$2')
        } else if (key && /^\s+\S/.test(line)) {
            fields[key] = `${fields[key]} ${line.trim()}`.trim()
        }
    }
    return { fields, body: match[2] ?? '' }
}

export const checkSkill = (dir: string): { errors: string[]; warnings: string[] } => {
    const errors: string[] = []
    const warnings: string[] = []
    const file = path.join(dir, 'SKILL.md')
    if (!fs.existsSync(file)) return { errors: ['There is no SKILL.md.'], warnings }
    const text = fs.readFileSync(file, 'utf8')
    const parsed = readFrontMatter(text)
    if (!parsed) return { errors: ['SKILL.md must start with front matter between two --- lines.'], warnings }

    const { name = '', description = '' } = parsed.fields
    const folder = path.basename(path.resolve(dir))
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) {
        errors.push('name: use lower case letters, numbers and single hyphens, at most 64 characters.')
    }
    if (name !== folder) errors.push(`name: "${name}" is not the name of the folder, "${folder}".`)
    if (!description) errors.push('description: it is missing.')
    if (description.length > 1024) errors.push(`description: ${description.length} characters, the limit is 1024.`)
    if (description && !/\buse\b.{0,40}\b(when|before|after|for|this)\b/i.test(description)) {
        warnings.push('description: say when to use the skill ("Use when ...").')
    }
    const lines = text.split('\n').length
    if (lines > 500) errors.push(`SKILL.md has ${lines} lines. Move detail into references/, the limit is 500.`)
    if (!parsed.body.trim()) errors.push('SKILL.md has no steps.')

    // files that the steps name must be there
    const named = new Set(
        [...parsed.body.matchAll(/(?:^|[\s(`"'])((?:scripts|references|assets|examples)\/[\w./-]*\w)/g)].map((m) => m[1] ?? '')
    )
    for (const relative of named) {
        if (!relative.includes('.') || /<|\*/.test(relative)) continue
        if (!fs.existsSync(path.join(dir, relative))) errors.push(`${relative} is named in the steps but it is not there.`)
    }
    for (const sub of ['scripts', 'references']) {
        const base = path.join(dir, sub)
        if (!fs.existsSync(base)) continue
        for (const item of fs.readdirSync(base)) {
            if (!parsed.body.includes(`${sub}/${item}`)) warnings.push(`${sub}/${item} is never named in the steps.`)
        }
    }
    return { errors, warnings }
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    const dir = process.argv[2]
    if (!dir) {
        console.error('Usage: check-skill.mts <skill folder>')
        process.exit(2)
    }
    const { errors, warnings } = checkSkill(dir)
    for (const line of errors) console.log(`error    ${line}`)
    for (const line of warnings) console.log(`warning  ${line}`)
    if (errors.length === 0) console.log(warnings.length ? 'The format is right.' : 'The skill is fine.')
    process.exit(errors.length ? 1 : 0)
}

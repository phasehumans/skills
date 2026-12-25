import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { readFrontMatter } from '../plugins/builders/skills/create-skill/scripts/check-skill.mjs'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const pluginsDir = path.join(root, 'plugins')

export const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
export const writeJson = (file, value) => fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)

export const readSkill = (dir) => {
    const front = readFrontMatter(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'))
    if (!front) throw new Error(`${dir}/SKILL.md has no front matter.`)
    return {
        name: front.fields.name,
        description: front.fields.description ?? '',
        userOnly: front.fields['disable-model-invocation'] === 'true',
    }
}

export const vendor = () => readJson(path.join(root, 'vendor.json'))

/** every plugin of the repository, by name */
export const readPlugins = () => {
    const { copied, linked } = vendor()
    return fs
        .readdirSync(pluginsDir)
        .sort()
        .map((name) => {
            const dir = path.join(pluginsDir, name)
            const skillsDir = path.join(dir, 'skills')
            const mcp = path.join(dir, '.mcp.json')
            const link = linked.find((item) => item.plugin === name)
            const from = new Map(
                copied
                    .filter((item) => item.plugin === name)
                    .flatMap((item) => item.skills.map((skill) => [path.basename(skill), item.repo]))
            )
            const own = fs.existsSync(skillsDir)
                ? fs
                      .readdirSync(skillsDir)
                      .sort()
                      .map((skill) => ({
                          ...readSkill(path.join(skillsDir, skill)),
                          dir: path.join(skillsDir, skill),
                          ...(from.has(skill) ? { from: from.get(skill) } : {}),
                      }))
                : []
            return {
                name,
                dir,
                manifest: readJson(path.join(dir, '.december-plugin', 'plugin.json')),
                december: readJson(path.join(dir, 'december.json')),
                mcpServers: fs.existsSync(mcp) ? readJson(mcp).mcpServers : {},
                skills: link ? (link.found ?? []) : own,
                link,
            }
        })
}

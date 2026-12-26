import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { readFrontMatter } from '../plugins/builders/skills/create-skill/scripts/check-skill.mts'

/** what a skill says about itself */
export type SkillInfo = { name: string; description: string; userOnly?: boolean }
/** a skill of a plugin. "dir" is not there when it stays in the repository of its author */
export type Skill = SkillInfo & { dir?: string; from?: string }
export type Copied = { plugin: string; repo: string; sha: string; license: string; skills: string[] }
export type Linked = Copied & { found?: SkillInfo[] }
export type Vendor = { copied: Copied[]; linked: Linked[] }
export type Manifest = {
    name: string
    version: string
    description: string
    author?: { name: string }
    homepage?: string
    license?: string
}
/** december.json: what the marketplace of December shows */
export type DecemberFile = {
    title: string
    category: string
    secrets?: { name: string; label: string }[]
    /** the servers of .mcp.json that the user signs in to in the browser (OAuth), with no key */
    signIn?: string[]
}
export type Plugin = {
    name: string
    dir: string
    manifest: Manifest
    december: DecemberFile
    mcpServers: Record<string, unknown>
    skills: Skill[]
    link?: Linked
}

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const pluginsDir = path.join(root, 'plugins')

export const readJson = <T,>(file: string): T => JSON.parse(fs.readFileSync(file, 'utf8')) as T
export const writeJson = (file: string, value: unknown) =>
    fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)

export const readSkill = (dir: string): Required<SkillInfo> => {
    const front = readFrontMatter(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'))
    if (!front) throw new Error(`${dir}/SKILL.md has no front matter.`)
    return {
        name: front.fields.name ?? '',
        description: front.fields.description ?? '',
        userOnly: front.fields['disable-model-invocation'] === 'true',
    }
}

export const vendor = () => readJson<Vendor>(path.join(root, 'vendor.json'))

/** every plugin of the repository, by name */
export const readPlugins = (): Plugin[] => {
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
                    .flatMap((item) => item.skills.map((skill) => [path.basename(skill), item.repo] as const))
            )
            const own: Skill[] = fs.existsSync(skillsDir)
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
                manifest: readJson<Manifest>(path.join(dir, '.december-plugin', 'plugin.json')),
                december: readJson<DecemberFile>(path.join(dir, 'december.json')),
                mcpServers: fs.existsSync(mcp) ? readJson<{ mcpServers: Record<string, unknown> }>(mcp).mcpServers : {},
                skills: link ? (link.found ?? []) : own,
                link,
            }
        })
}

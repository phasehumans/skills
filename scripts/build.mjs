#!/usr/bin/env node
// Makes .december-plugin/marketplace.json from the plugin folders. Run it after a change.
//
//   node scripts/build.mjs           writes the file
//   node scripts/build.mjs --check   fails when the file is old
import fs from 'node:fs'
import path from 'node:path'

import { readPlugins, root } from './lib.mjs'

const file = path.join(root, '.december-plugin', 'marketplace.json')

const marketplace = {
    name: 'december-official',
    owner: { name: 'December', email: 'team@trydecember.com' },
    metadata: { description: 'Skills, plugins and connections for coding agents' },
    plugins: readPlugins().map(({ name, manifest, december, link }) => ({
        name,
        description: manifest.description,
        version: manifest.version,
        author: manifest.author,
        category: december.category,
        homepage: manifest.homepage,
        ...(link
            ? {
                  source: { source: 'github', repo: link.repo, sha: link.sha },
                  strict: false,
                  skills: link.skills.map((skill) => `./${skill}`),
              }
            : { source: `./plugins/${name}` }),
    })),
}

const text = `${JSON.stringify(marketplace, null, 2)}\n`
if (process.argv.includes('--check')) {
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
        console.error('.december-plugin/marketplace.json is old. Run: node scripts/build.mjs')
        process.exit(1)
    }
    console.log('.december-plugin/marketplace.json is up to date.')
} else {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text)
    console.log(`${marketplace.plugins.length} plugins`)
}

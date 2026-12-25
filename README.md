<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <b>English</b> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a> | <a href="README.ru.md">Русский</a> | <a href="README.mr.md">मराठी</a>
</p>

Skills, plugins and connections for [December](https://trydecember.com). They also work in other coding agents.

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **Skills.** Steps that an agent follows for one job, such as `plan`, `debug`, `tdd` or `code-review`.
- **Plugins.** Sets of skills and connections that you install together. There are 90+ in this repo.
- **Connections.** MCP servers for the tools you use, such as GitHub, Stripe, Sentry, Linear and Supabase.
- **From the source.** Skills from Stripe, Vercel, Anthropic, Matt Pocock and others come from their own repos and keep their licenses.

### Get started

The core skills are built into December. To add a plugin, run:

```bash
december plugin discover
december plugin install stripe
```

In December Cloud, open **Settings > Connections > Plugins**.

Other agents:

```bash
npx skills add phasehumans/skills
```

Read the docs for [skills](https://trydecember.com/docs/skills) and [plugins](https://trydecember.com/docs/plugins) for more.

### Feedback and bugs

If you find a bug or want a skill, [open an issue](https://github.com/phasehumans/skills/issues) or email [team@trydecember.com](mailto:team@trydecember.com).

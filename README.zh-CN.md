<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <a href="README.md">English</a> | <b>简体中文</b> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a> | <a href="README.ru.md">Русский</a> | <a href="README.mr.md">मराठी</a>
</p>

适用于 [December](https://trydecember.com) 的 Skills、插件和连接。它们也可以在其他编程智能体中使用。

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **Skills。** 智能体完成某项工作时遵循的步骤，例如 `plan`、`debug`、`tdd` 或 `code-review`。
- **插件。** 一次安装的一组 Skills 和连接。本仓库中有 90 多个插件。
- **连接。** 连接你所用工具的 MCP 服务器，例如 GitHub、Stripe、Sentry、Linear 和 Supabase。
- **来自原始仓库。** Stripe、Vercel、Anthropic、Matt Pocock 等的 Skills 来自他们自己的仓库，并保留原有许可证。

### 快速上手

核心 Skills 已内置在 December 中。要添加插件，请运行：

```bash
december plugin discover
december plugin install stripe
```

在 December Cloud 中，打开 **Settings > Connections > Plugins**。

其他智能体：

```bash
npx skills add phasehumans/skills
```

更多内容请阅读 [Skills](https://trydecember.com/docs/skills) 和[插件](https://trydecember.com/docs/plugins)文档。

### 反馈与问题报告

发现问题或想要新的 Skill？欢迎[提交 Issue](https://github.com/phasehumans/skills/issues) 或发送邮件至 [team@trydecember.com](mailto:team@trydecember.com)。

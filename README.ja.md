<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <b>日本語</b> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a> | <a href="README.ru.md">Русский</a> | <a href="README.mr.md">मराठी</a>
</p>

[December](https://trydecember.com) のためのスキル、プラグイン、接続です。ほかのコーディングエージェントでも使えます。

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **スキル。** エージェントが 1 つの作業で従う手順です。`plan`、`debug`、`tdd`、`code-review` などがあります。
- **プラグイン。** まとめてインストールできるスキルと接続のセットです。このリポジトリには 90 以上あります。
- **接続。** GitHub、Stripe、Sentry、Linear、Supabase など、お使いのツールにつながる MCP サーバーです。
- **提供元のスキル。** Stripe、Vercel、Anthropic、Matt Pocock などのスキルは、それぞれのリポジトリから取得し、元のライセンスを保持しています。

### クイックスタート

基本のスキルは December に組み込まれています。プラグインを追加するには、次を実行します：

```bash
december plugin discover
december plugin install stripe
```

December Cloud では、**Settings > Connections > Plugins** を開きます。

ほかのエージェント：

```bash
npx skills add trydecember/skills
```

詳しくは[スキル](https://trydecember.com/docs/skills)と[プラグイン](https://trydecember.com/docs/plugins)のドキュメントをご覧ください。

### フィードバック & バグ報告

バグを見つけた場合や欲しいスキルがある場合は、[Issue を作成](https://github.com/trydecember/skills/issues)するか、[team@trydecember.com](mailto:team@trydecember.com) までメールでお知らせください。

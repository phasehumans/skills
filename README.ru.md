<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <a href="README.es.md">Español</a> | <b>Русский</b> | <a href="README.mr.md">मराठी</a>
</p>

Скиллы, плагины и подключения для [December](https://trydecember.com). Они также работают в других агентах для программирования.

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **Скиллы.** Шаги, которым агент следует в одной задаче, например `plan`, `debug`, `tdd` или `code-review`.
- **Плагины.** Наборы скиллов и подключений, которые устанавливаются вместе. В этом репозитории их более 90.
- **Подключения.** MCP-серверы для ваших инструментов, например GitHub, Stripe, Sentry, Linear и Supabase.
- **Из первоисточника.** Скиллы от Stripe, Vercel, Anthropic, Matt Pocock и других взяты из их репозиториев и сохраняют свои лицензии.

### Начало работы

Основные скиллы встроены в December. Чтобы добавить плагин, выполните:

```bash
december plugin discover
december plugin install stripe
```

В December Cloud откройте **Settings > Connections > Plugins**.

Другие агенты:

```bash
npx skills add phasehumans/skills
```

Подробнее читайте в документации о [скиллах](https://trydecember.com/docs/skills) и [плагинах](https://trydecember.com/docs/plugins).

### Обратная связь и ошибки

Нашли ошибку или хотите новый скилл? [Создайте issue](https://github.com/phasehumans/skills/issues) или напишите на [team@trydecember.com](mailto:team@trydecember.com).

<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | <b>Español</b> | <a href="README.ru.md">Русский</a> | <a href="README.mr.md">मराठी</a>
</p>

Skills, plugins y conexiones para [December](https://trydecember.com). También funcionan en otros agentes de programación.

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **Skills.** Pasos que un agente sigue para una tarea, como `plan`, `debug`, `tdd` o `code-review`.
- **Plugins.** Conjuntos de skills y conexiones que se instalan juntos. Hay más de 90 en este repositorio.
- **Conexiones.** Servidores MCP para las herramientas que usas, como GitHub, Stripe, Sentry, Linear y Supabase.
- **Desde su origen.** Las skills de Stripe, Vercel, Anthropic, Matt Pocock y otros vienen de sus propios repositorios y conservan sus licencias.

### Primeros pasos

Las skills básicas vienen incluidas en December. Para añadir un plugin, ejecuta:

```bash
december plugin discover
december plugin install stripe
```

En December Cloud, abre **Settings > Connections > Plugins**.

Otros agentes:

```bash
npx skills add phasehumans/skills
```

Lee la documentación de [skills](https://trydecember.com/docs/skills) y [plugins](https://trydecember.com/docs/plugins) para saber más.

### Comentarios y errores

Si encuentras un error o quieres una skill nueva, [abre un issue](https://github.com/phasehumans/skills/issues) o escribe a [team@trydecember.com](mailto:team@trydecember.com).

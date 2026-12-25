<p align="center">
  <img src="./assets/logo.svg" alt="december" width="80" height="80" />
</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <b>한국어</b> | <a href="README.es.md">Español</a> | <a href="README.ru.md">Русский</a> | <a href="README.mr.md">मराठी</a>
</p>

[December](https://trydecember.com)를 위한 스킬, 플러그인, 연결입니다. 다른 코딩 에이전트에서도 사용할 수 있습니다.

<p align="center">
  <img src="./assets/readme.png" alt="Logos of tools that have a plugin in this repo" width="100%"/>
</p>

- **스킬.** 에이전트가 한 가지 작업을 할 때 따르는 단계입니다. `plan`, `debug`, `tdd`, `code-review` 등이 있습니다.
- **플러그인.** 한 번에 설치하는 스킬과 연결 묶음입니다. 이 저장소에 90개 이상 있습니다.
- **연결.** GitHub, Stripe, Sentry, Linear, Supabase 등 사용 중인 도구를 위한 MCP 서버입니다.
- **원본 저장소에서.** Stripe, Vercel, Anthropic, Matt Pocock 등의 스킬은 각자의 저장소에서 가져오며 원래 라이선스를 유지합니다.

### 시작하기

핵심 스킬은 December에 내장되어 있습니다. 플러그인을 추가하려면 다음을 실행하세요:

```bash
december plugin discover
december plugin install stripe
```

December Cloud에서는 **Settings > Connections > Plugins**를 여세요.

다른 에이전트:

```bash
npx skills add phasehumans/skills
```

자세한 내용은 [스킬](https://trydecember.com/docs/skills)과 [플러그인](https://trydecember.com/docs/plugins) 문서를 참고하세요.

### 피드백 & 버그 제보

버그를 발견했거나 원하는 스킬이 있다면 [이슈를 등록](https://github.com/phasehumans/skills/issues)하거나 [team@trydecember.com](mailto:team@trydecember.com)으로 이메일을 보내 주세요.

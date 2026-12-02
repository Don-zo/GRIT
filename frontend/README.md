# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## 운영 오류 수집 (Sentry)

GitHub 저장소 Settings → Secrets and variables → Actions에 아래 값을 등록한 뒤
프론트 배포 워크플로를 다시 실행합니다. main과 dev/front 모두 같은 운영 배포에 적용됩니다.

| 종류 | 이름 | 값 |
| --- | --- | --- |
| Variable | VITE_SENTRY_DSN | 프론트 프로젝트의 공개 DSN |
| Variable | SENTRY_ORG | 조직 slug |
| Variable | SENTRY_PROJECT | 프로젝트 slug |
| Secret | SENTRY_AUTH_TOKEN | 릴리스 생성 및 소스맵 업로드용 조직 토큰 |

DSN이 없거나 개발 서버이면 수집하지 않습니다. DSN만 설정하면 오류 수집만 켜집니다.
네 값이 모두 있으면 커밋 SHA를 릴리스로 사용해 원본 소스가 포함된 맵을 Sentry에 업로드합니다.
업로드 실패 시 배포가 중단됩니다. 맵은 S3 업로드 대상에서 제외합니다.

오류 원문과 사용자 정보, 페이지 URL은 제외하고 오류 유형과 동일 출처 번들 위치를 남깁니다.
성능 추적과 세션 리플레이는 사용하지 않습니다. 네트워크 요청 자체에서 전달되는 IP도
저장하지 않으려면 Sentry 프로젝트의 IP 저장 방지 설정을 켜세요.

Node 24에서 `node --test tests/sentryEvent.test.mjs`로 필터를 확인합니다.
활성화 후 배포 페이지의 개발자 도구에서 `setTimeout(() => { throw new Error("check") })`로
이벤트 수신을 확인합니다. 콘솔 오류에는 번들 위치가 없으므로 원본 파일과 줄 번호는
앱 코드에서 발생한 오류로 확인합니다.

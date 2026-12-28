# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · **한국어** · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

외부 라이브러리 없이 웹페이지에 리퀴드 글래스 메뉴, 스위치, 렌즈를 추가하세요. Chrome, Safari, Firefox에서 굴절을 조절하고 HTML을 복사할 수 있습니다.

[홈](https://liquidglass.dev/ko/) · [실험실](https://liquidglass.dev/ko/#playground) · [문서](https://liquidglass.dev/ko/docs/) · [핵심 API](https://liquidglass.dev/ko/docs/#api)

[![유리 렌즈를 통과한 Glass 글자와 설산 능선이 굴절되는 데모.](../images/alpine-social.jpg)](https://liquidglass.dev/ko/)

## 설치

페이지마다 압축 버전 `components.min.js` 또는 원본 `components.js` 중 하나를 한 번만 불러오세요. 모든 `lg-*` 요소가 자동으로 활성화됩니다.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="음량"></lg-slider>
```

## 이미지 위의 유리

버튼, 패널, 탐색 막대, 메뉴, 알림, Dock의 배경은 컨테이너의 `data-lg-backdrop`로 지정합니다. 비워 두면 CSS 배경을, 선택자를 넣으면 내부 이미지를 사용합니다.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">홈</a>
    <a href="/docs/">문서</a>
  </lg-navbar>
</div>
```

## 컴포넌트

- [`lg-switch`](https://liquidglass.dev/ko/docs/#switch) — 기본 체크박스의 흰 손잡이를 길게 누르면 유리로 변해 아래 트랙을 굴절시킵니다.
- [`lg-slider`](https://liquidglass.dev/ko/docs/#slider) — 기본 범위 입력입니다. 값이 보이도록 유리 손잡이가 채움 영역을 살짝 굴절시킵니다.
- [`lg-segmented`](https://liquidglass.dev/ko/docs/#segmented) — 방향키로 선택하는 라디오 그룹입니다. 유리 렌즈가 탄력 있게 움직이며 속도에 따라 늘어납니다.
- [`lg-button`](https://liquidglass.dev/ko/docs/#button) — 누르면 압축되는 유리 버튼입니다. `href`가 있으면 링크가 됩니다.
- [`lg-panel`](https://liquidglass.dev/ko/docs/#panel) — 콘텐츠를 담는 반투명 유리 카드입니다. 내부 컨트롤에는 `--lg-surface: transparent`를 쓰세요.
- [`lg-navbar`](https://liquidglass.dev/ko/docs/#navbar) — 링크와 버튼 위에서 표시가 포인터를 따라가다가 현재 항목(`aria-current="page"`)으로 돌아갑니다.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ko/docs/#menubar) — 반투명 유리 패널에 강조 표시가 움직입니다. 방향키, Enter, Escape로 조작합니다.
- [`lg-toast` / `toast()`](https://liquidglass.dev/ko/docs/#toast) — 위에서 내려와 탄력 있게 늘어났다가 자동으로 사라집니다. 화면 읽기 프로그램에는 polite 라이브 영역으로 알립니다.
- [`lg-dock`](https://liquidglass.dev/ko/docs/#dock) — 아이콘 버튼용 유리 선반입니다. 확대 렌즈가 포인터나 키보드 초점을 따라갑니다.
- [`lg-lens`](https://liquidglass.dev/ko/docs/#lens) — 불투명한 배경의 콘텐츠를 감싸면 렌즈가 포인터를 따라갑니다. 밖에서는 원래 DOM의 글자를 선택하고 링크를 누를 수 있습니다.

## 핵심 API

`createGlass(element, options)`는 요소 자체의 픽셀을 굴절시킵니다. 이동 비용은 작고 모양이나 광학 속성이 바뀔 때만 맵을 다시 만듭니다.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[광학 속성](https://liquidglass.dev/ko/docs/#optics) · [테마](https://liquidglass.dev/ko/docs/#theming) · [WebGL](https://liquidglass.dev/ko/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## 브라우저 지원

Chrome, Safari, Firefox에서 배경 이미지를 굴절시키려면 `data-lg-backdrop`으로 이미지를 지정하세요. 뒤에 있는 임의의 DOM 콘텐츠는 Chromium에서만 굴절되며 다른 브라우저에서는 흐리게 표시됩니다.

WebKit 입력 크기 제한으로 타일이 생기지 않도록 필터 영역을 작게 유지하세요.

## AI 에이전트 스킬

저장소의 Claude Code 및 Codex용 `liquid-glass-web` 스킬은 구현 방법, 엔진별 보정, 컴포넌트 사용법과 세 브라우저에서 화면을 캡처하는 스크립트를 제공합니다.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 기여 및 라이선스

MIT 라이선스. Aave Labs의 “Building Glass for the Web”에서 영감을 받아 독자적으로 구현했습니다. 배경 이미지의 권리는 각 소유자에게 있습니다.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)

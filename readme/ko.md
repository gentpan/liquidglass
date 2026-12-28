# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · **한국어** · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

외부 라이브러리가 필요 없는 웹 컴포넌트 11개로 리퀴드 글래스 메뉴, 스위치, 렌즈를 만드세요. Chrome, Safari, Firefox에서 굴절 효과를 조절한 뒤 HTML을 복사할 수 있습니다.

[홈](https://liquidglass.dev/ko-KR/) · [실험실](https://liquidglass.dev/ko-KR/#playground) · [문서](https://liquidglass.dev/ko-KR/docs/) · [핵심 API](https://liquidglass.dev/ko-KR/docs/#api)

[![유리 렌즈를 통과한 Glass 글자와 설산 능선이 굴절되는 데모.](../images/alpine-social.jpg)](https://liquidglass.dev/ko-KR/)

## 설치

페이지마다 압축 버전 `components.min.js` 또는 원본 `components.js` 중 하나를 한 번만 불러오세요. 모든 `lg-*` 요소가 자동으로 활성화됩니다.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="음량"></lg-slider>
```

## 이미지 위의 유리

버튼, 패널, 탐색 막대, 메뉴, 토스트, Dock의 배경은 상위 컨테이너의 `data-lg-backdrop` 속성으로 지정합니다. 값을 비워 두면 컨테이너의 CSS 배경을 사용하고, 선택자를 지정하면 컨테이너 안에서 일치하는 이미지를 사용합니다. 개별 요소에는 `backdrop` 속성으로 이미지 선택자를 지정할 수 있습니다.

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

- [`lg-switch`](https://liquidglass.dev/ko-KR/docs/#switch) — 기본 체크박스의 흰 손잡이를 길게 누르면 유리로 변해 아래 트랙을 굴절시킵니다.
- [`lg-slider`](https://liquidglass.dev/ko-KR/docs/#slider) — 기본 범위 입력 요소를 사용합니다. 현재 값을 쉽게 파악할 수 있도록 유리 손잡이가 트랙의 채워진 부분을 살짝 굴절시킵니다.
- [`lg-segmented`](https://liquidglass.dev/ko-KR/docs/#segmented) — 방향키로 선택하는 라디오 그룹입니다. 유리 렌즈가 탄력 있게 움직이며 속도에 따라 늘어납니다.
- [`lg-button`](https://liquidglass.dev/ko-KR/docs/#button) — 누르면 압축되는 유리 버튼입니다. `href`가 있으면 링크가 됩니다.
- [`lg-panel`](https://liquidglass.dev/ko-KR/docs/#panel) — 콘텐츠를 담는 반투명 유리 카드입니다. 내부 컨트롤에는 `--lg-surface: transparent`를 쓰세요.
- [`lg-navbar`](https://liquidglass.dev/ko-KR/docs/#navbar) — 링크와 버튼 위에서 표시가 포인터를 따라가다가 현재 항목(`aria-current="page"`)으로 돌아갑니다.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ko-KR/docs/#menubar) — 반투명 유리 패널에 강조 표시가 움직입니다. 방향키, Enter, Escape로 조작합니다.
- [`lg-toast` / `toast()`](https://liquidglass.dev/ko-KR/docs/#toast) — 토스트는 위에서 미끄러져 내려오며 탄력 있게 늘어났다가 기본적으로 자동으로 사라집니다. 알림 영역에 `aria-live="polite"`가 설정되어 있어 스크린 리더가 현재 읽는 내용을 중단하지 않고 알림을 전달합니다.
- [`lg-dock`](https://liquidglass.dev/ko-KR/docs/#dock) — 아이콘 버튼을 배치하는 유리 막대입니다. 확대 렌즈가 포인터나 키보드 포커스를 따라 아이콘 사이를 이동합니다.
- [`lg-lens`](https://liquidglass.dev/ko-KR/docs/#lens) — 불투명한 배경의 콘텐츠를 감싸면 렌즈가 포인터를 따라갑니다. 밖에서는 원래 DOM의 글자를 선택하고 링크를 누를 수 있습니다.

## 핵심 API

`createGlass(element, options)`는 요소 자체의 픽셀 위치를 바꾸는 렌즈를 추가합니다. 렌즈를 이동할 때는 변위 맵을 재사용합니다. 모양이나 광학 설정을 변경하면 새 맵이 필요할 수 있습니다.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[광학 속성](https://liquidglass.dev/ko-KR/docs/#optics) · [테마](https://liquidglass.dev/ko-KR/docs/#theming) · [WebGL](https://liquidglass.dev/ko-KR/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## 브라우저 지원

Chrome, Safari, Firefox에서 배경 이미지를 굴절시키려면 `data-lg-backdrop`으로 이미지를 지정하세요. 뒤에 있는 임의의 DOM 콘텐츠는 Chromium에서만 굴절되며 다른 브라우저에서는 흐리게 표시됩니다.

WebKit 입력 크기 제한으로 타일이 생기지 않도록 필터 영역을 작게 유지하세요.

## AI 에이전트 스킬

Claude Code와 Codex용 `liquid-glass-web` 스킬은 굴절 원리, 브라우저별 조정 방법, 컴포넌트 사용법을 설명합니다. Chrome, WebKit, Firefox의 렌더링 결과를 비교할 수 있는 macOS용 화면 캡처 스크립트도 포함되어 있습니다. 설치 스크립트가 각 에이전트의 디렉터리를 찾습니다.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 감사의 말 및 라이선스

MIT 라이선스. Aave Labs의 “Building Glass for the Web”에서 영감을 받아 독자적으로 구현했습니다. 배경 이미지의 권리는 각 소유자에게 있습니다.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)

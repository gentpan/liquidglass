# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · **한국어** · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

외부 라이브러리 없이 웹 컴포넌트 15개로 메뉴, 스위치, 렌즈에 리퀴드 글래스 효과를 적용하세요. 굴절과 흐림을 실시간으로 조절하고 생성된 HTML을 복사할 수 있습니다.

[홈](https://liquidglass.dev/ko-KR/) · [예제](https://liquidglass.dev/ko-KR/#components) · [실험실](https://liquidglass.dev/ko-KR/#playground) · [문서](https://liquidglass.dev/ko-KR/docs/) · [핵심 API](https://liquidglass.dev/ko-KR/docs/#api) · [AI 에이전트 스킬](../skill/liquid-glass-web/SKILL.md)

[![유리 렌즈를 통과한 Glass 글자와 설산 능선이 굴절되는 데모.](../images/alpine-social.jpg)](https://liquidglass.dev/ko-KR/)

## 설치

아래 코드를 HTML 파일로 저장하고 브라우저에서 여세요. 스위치를 누르고 있으면 흰색 손잡이가 커지면서 유리 렌즈로 변하고 그 아래 트랙이 굴절되어 보입니다.

```html
<!doctype html>
<html lang="ko-KR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="음량"></lg-slider>
<lg-segmented value="week" label="기간">
  <button value="day">일</button>
  <button value="week">주</button>
</lg-segmented>
```

[유리 효과 조절하기](https://liquidglass.dev/ko-KR/#playground) — 렌즈를 조절한 뒤 HTML을 복사하거나 링크로 설정을 공유하세요. HTML의 예제 이미지는 원하는 이미지로 바꿀 수 있습니다.

## 어떤 파일을 불러와야 하나요?

페이지마다 압축 버전 `components.min.js` 또는 원본 `components.js` 중 하나를 한 번만 불러오세요. 모든 `lg-*` 요소가 자동으로 활성화됩니다.

직접 호스팅하려면 엔진이 포함된 [components.min.js](../lib/components.min.js)만 다운로드하세요. 압축하지 않은 소스를 쓰려면 [liquid-glass.js](../lib/liquid-glass.js)와 [components.js](../lib/components.js)를 같은 폴더에 저장하고 `components.js`를 가져오세요. 호스팅된 파일은 교차 출처 가져오기를 지원합니다.

공식 사이트의 파일은 배포할 때마다 갱신됩니다. 버전을 고정하려면 특정 커밋의 파일을 직접 호스팅하세요. 서버 사이드 렌더링을 사용하는 앱에서는 클라이언트에서 컴포넌트를 불러오세요.

[컴포넌트](../lib/components.d.ts), [핵심 API](../lib/liquid-glass.d.ts), [WebGL 렌더러](../lib/glass-webgl.d.ts)의 TypeScript 타입 선언을 확인하세요.

## 이미지 위에 유리 효과 적용하기

버튼, 패널, 탐색 막대, 메뉴, 토스트, Dock의 배경은 상위 컨테이너의 `data-lg-backdrop` 속성으로 지정합니다. 값을 비워 두면 컨테이너의 CSS 배경을 사용하고, 선택자를 지정하면 컨테이너 안에서 일치하는 이미지를 사용합니다. 개별 요소에는 `backdrop` 속성으로 이미지 선택자를 지정할 수 있습니다.

첫 번째 예제 아래에 다음 코드를 추가하고 `photo.jpg`를 사용할 이미지의 URL로 바꾸세요.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/ko-KR/" aria-current="page">홈</a>
    <a href="https://liquidglass.dev/ko-KR/docs/">문서</a>
  </lg-navbar>
</div>
```

![설산을 배경으로 한 유리 메뉴 막대와 펼쳐진 편집 메뉴, Dock](../.github/menubar.jpg)

## 컴포넌트

- [`lg-switch`](https://liquidglass.dev/ko-KR/docs/#switch) — 기본 체크박스를 사용한 스위치입니다. 스위치를 누르고 있으면 흰색 손잡이가 유리 렌즈로 변해 아래 트랙이 굴절되어 보입니다.
- [`lg-slider`](https://liquidglass.dev/ko-KR/docs/#slider) — 기본 범위 입력 요소를 사용합니다. 현재 값을 쉽게 파악할 수 있도록 유리 손잡이가 트랙의 채워진 부분을 살짝 굴절시킵니다.
- [`lg-segmented`](https://liquidglass.dev/ko-KR/docs/#segmented) — 방향키로 선택하는 라디오 그룹입니다. 유리 렌즈가 탄력 있게 움직이며 속도에 따라 늘어납니다.
- [`lg-button`](https://liquidglass.dev/ko-KR/docs/#button) — 유리 버튼을 누르면 모양이 살짝 변합니다. `href`를 지정하면 링크로 표시됩니다.
- [`lg-action-button`](https://liquidglass.dev/ko-KR/docs/#action-button) — 누르면 화살표가 버튼에 합쳐집니다. 저장 시연이 끝나면 초기화됩니다.
- [`lg-slide-confirm`](https://liquidglass.dev/ko-KR/docs/#slide-confirm) — 화살표를 끝까지 끌어 놓으면 확인하고 중간에 놓으면 취소합니다. Enter 또는 스페이스 키로도 확인할 수 있습니다.
- [`lg-sheet`](https://liquidglass.dev/ko-KR/docs/#sheet) — 손잡이를 끌거나 위아래 화살표 키로 높이를 조절합니다. 아래로 끌거나 Esc 키로 닫습니다.
- [`lg-popover`](https://liquidglass.dev/ko-KR/docs/#popover) — 버튼에서 펼쳐지며 아래 공간이 부족하면 위에 표시됩니다. 바깥을 클릭하거나 Esc 키로 닫습니다.
- [`lg-panel`](https://liquidglass.dev/ko-KR/docs/#panel) — 콘텐츠를 담는 반투명 유리 카드입니다. 내부 컨트롤에는 `--lg-surface: transparent`를 쓰세요.
- [`lg-navbar`](https://liquidglass.dev/ko-KR/docs/#navbar) — 링크나 버튼으로 구성된 탐색 막대입니다. 유리 표시기는 포인터를 따라 움직이다가 포인터가 막대를 벗어나면 현재 항목(`aria-current="page"`)으로 돌아갑니다.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ko-KR/docs/#menubar) — 메뉴 막대에서 메뉴를 열면 반투명 유리 패널이 나타납니다. 강조 표시가 항목 사이를 부드럽게 이동하며 방향키, Enter, Esc로 메뉴를 조작할 수 있습니다.
- [`lg-toast` / `toast()`](https://liquidglass.dev/ko-KR/docs/#toast) — 토스트는 위에서 미끄러져 내려오며 탄력 있게 늘어납니다. 기본 설정에서는 잠시 후 자동으로 사라집니다. 알림 영역에 `aria-live="polite"`가 설정되어 있어 스크린 리더가 읽던 내용을 마친 뒤 알림을 전달할 수 있습니다.
- [`lg-dock`](https://liquidglass.dev/ko-KR/docs/#dock) — 아이콘 버튼을 배치하는 유리 막대입니다. 확대 렌즈가 포인터나 키보드 포커스를 따라 아이콘 사이를 이동합니다.
- [`lg-lens`](https://liquidglass.dev/ko-KR/docs/#lens) — 불투명한 배경의 콘텐츠를 감싸면 렌즈가 포인터를 따라갑니다. 밖에서는 원래 DOM의 글자를 선택하고 링크를 누를 수 있습니다.

[광학 속성](https://liquidglass.dev/ko-KR/docs/#optics) · [테마](https://liquidglass.dev/ko-KR/docs/#theming) · [접근성](https://liquidglass.dev/ko-KR/docs/#a11y)

## 핵심 API

CSS `filter` 속성으로 요소에 SVG 필터를 적용합니다. 필터 안의 `feDisplacementMap`이 변위 맵에 따라 픽셀을 이동합니다.

`createGlass(element, options)`는 요소 자체의 픽셀 위치를 바꾸는 렌즈를 추가합니다. 렌즈를 이동할 때는 변위 맵을 재사용합니다. 모양이나 광학 설정을 변경하면 새 맵이 필요할 수 있습니다.

이미지 예제 뒤에 `<script type="module">` 태그를 추가하고 그 안에 다음 코드를 넣으세요. 렌즈가 `x = 120` 위치로 이동합니다. 이미지를 두 번 클릭하면 렌즈가 사라집니다.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 캐시할 맵의 너비와 높이를 CSS 픽셀 단위로 지정합니다. 기본값은 각각 0이며 렌즈의 너비와 높이를 따릅니다. 크기를 고정하면 렌즈를 늘릴 때 맵을 재사용할 수 있습니다.
- `mapRadius` — 캐시할 맵의 모서리 반경을 CSS 픽셀 단위로 지정합니다. 기본값 −1은 렌즈의 모서리 반경을 따릅니다.
- `mapScale` — CSS 픽셀당 맵의 픽셀 수입니다. 기본값 0은 기기 픽셀 비율을 사용합니다. 상한은 2이며 표면이 크면 더 낮아집니다.

`renderLensMap(options, scale, encoding)`은 `{ canvas, width, height, scale }` 객체를 반환합니다. 두 렌더러는 `canvas`에 그린 변위 맵을 사용합니다. `document`가 없는 환경에서는 캔버스 값이 `null`입니다. `engine`의 값은 `blink`, `webkit`, `gecko`, `unknown` 중 하나입니다.

`scale`의 기본값은 1입니다. `options.squircle`을 `true`로 설정하면 맵 모서리가 지수 4인 초타원 곡선을 따릅니다.

세 번째 인수는 생략할 수 있으며 두 옵션의 기본값은 `false`입니다. `opaque`는 렌즈 외부를 불투명한 중성 회색으로 채웁니다. `normalizedSpecular`는 정규화한 하이라이트를 파란색 채널에 저장합니다. 렌더러는 맵을 다시 생성하지 않고도 하이라이트 강도를 조절할 수 있습니다.

## [WebGL](https://liquidglass.dev/ko-KR/docs/#webgl)

재생 중인 `<video>`나 캔버스에 굴절 효과를 적용하려면 [glass-webgl.js](../lib/glass-webgl.js)를 사용하세요. SVG 렌더러와 같은 변위 맵으로 WebGL에서 렌즈를 그립니다. 화면이 늘어나지 않도록 출력 캔버스의 가로세로 비율을 원본과 맞추세요.

`glass-webgl.js`와 `liquid-glass.js`를 같은 폴더에 두고 `glass-webgl.js`에서 `createGlassRenderer`를 가져오세요. 연속으로 렌더링하려면 `renderer.start()`를, 한 프레임만 그리려면 `renderer.render()`를 호출하세요. 원본 캔버스를 다시 그린 뒤 다음 프레임 전에 `renderer.markSourceDirty()`를 호출하세요. `renderer.setSource(next)`로 소스를 바꾸고 `renderer.destroy()`로 리소스를 해제합니다.

## 브라우저 지원

Chrome과 Edge 등 Chromium 기반 브라우저, macOS 및 iOS용 Safari, Firefox에서는 컨트롤과 렌즈, 배경을 지정한 유리 요소에 굴절 효과를 적용할 수 있습니다.

배경을 지정하지 않으면 Chromium에서는 `backdrop-filter`로 뒤쪽 페이지에 굴절 효과를 적용합니다. 다른 브라우저에서는 배경을 흐리게 처리합니다.

WebKit 입력 크기 제한으로 타일이 생기지 않도록 필터 영역을 작게 유지하세요.

[`lg-panel`](https://liquidglass.dev/ko-KR/docs/#panel) — 굴절 모드에서는 기본적으로 2px의 흐림 효과를 적용합니다. `blur="0"`으로 끌 수 있습니다. 배경을 지정하지 않으면 Safari와 Firefox는 대신 `--lg-fallback`을 사용합니다. 이 필터를 끄려면 `none`으로 설정하세요. 유리 색조는 `--lg-tint`로 따로 조절합니다.

## AI 에이전트 스킬

Claude Code와 Codex용 `liquid-glass-web` 스킬은 굴절 원리, 브라우저별 조정 방법, 컴포넌트 사용법을 설명합니다. Chrome, WebKit, Firefox의 렌더링 결과를 비교할 수 있는 macOS용 화면 캡처 스크립트도 포함되어 있습니다. 설치 스크립트가 각 에이전트의 디렉터리를 찾습니다.

실행하기 전에 [설치 스크립트](../install-skill.sh)를 확인하세요. [스킬 폴더](../skill/liquid-glass-web)를 에이전트의 `skills` 폴더에 직접 복사해도 됩니다.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

에이전트에게 “메인 이미지 위에 유리 탐색 막대를 추가하고 키보드만으로 각 링크를 선택하고 열 수 있는지 확인해 줘”라고 요청해 보세요.

## 로컬 개발

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[한국어](http://localhost:4180/ko-KR/) · [문서](http://localhost:4180/ko-KR/docs/)

사이트 번역은 `assets/locales/`에서, 검색 결과에 표시할 설명은 `scripts/languages.mjs`에서 수정합니다. README 전용 문구는 `scripts/readme.mjs`에, 템플릿은 `scripts/guides.mjs`에 있습니다. `npm run build`로 페이지와 가이드를 다시 생성한 뒤 `npm run check:build`로 누락된 변경 사항이 있는지 확인하세요.

라이브러리를 수정한 뒤 `scripts/sync-skill.sh`를 실행해 스킬 폴더의 사본을 갱신하세요. 변경 사항을 제출하기 전에 `npm run check:sync`와 `npm run check:types`를 실행하세요.

## 감사의 말 및 라이선스

[MIT](../LICENSE) 라이선스. Aave Labs의 [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web)에 소개된 DOM 변위 맵 기법을 독자적으로 구현했습니다. 아이콘은 [Lucide](https://lucide.dev) (ISC)에서 제공했습니다.

데모 배경 이미지의 저작권은 각 권리자에게 있으며 코드의 MIT 라이선스는 해당 이미지에 적용되지 않습니다.

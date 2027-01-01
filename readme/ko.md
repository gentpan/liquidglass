# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · **한국어** · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

외부 라이브러리 없이 웹 컴포넌트 68개로 메뉴, 스위치, 렌즈에 리퀴드 글래스 효과를 적용하세요. 굴절과 흐림을 실시간으로 조절하고 생성된 HTML을 복사할 수 있습니다.

[홈](https://liquidglass.dev/ko-KR/) · [예제](https://liquidglass.dev/ko-KR/#components) · [실험실](https://liquidglass.dev/ko-KR/#playground) · [문서](https://liquidglass.dev/ko-KR/docs/) · [핵심 API](https://liquidglass.dev/ko-KR/docs/#api) · [AI 에이전트 스킬](../skill/liquid-glass-web/SKILL.md)

[![유리 렌즈를 통과한 Glass 글자와 설산 능선이 굴절되는 데모.](../images/alpine-social.jpg)](https://liquidglass.dev/ko-KR/)

## 설치

아래 코드를 HTML 파일로 저장하고 브라우저에서 여세요. 스위치를 누르고 있으면 흰색 손잡이가 커지면서 유리 렌즈로 변하고 그 아래 트랙이 굴절되어 보입니다.

```html
<!doctype html>
<html lang="ko-KR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/ko-KR/docs/#input) — 입력하면 오른쪽에 지우기 버튼이 분리됩니다. 지운 뒤에도 커서는 입력란에 남습니다.
- [`lg-search`](https://liquidglass.dev/ko-KR/docs/#search) — 범위를 선택하고 입력해 결과를 좁히세요. 방향키로 이동하고 Enter로 선택하세요.
- [`lg-select`](https://liquidglass.dev/ko-KR/docs/#select) — 방향키로 항목을 살펴보고 Enter로 선택하거나 Esc로 취소하세요.
- [`lg-dialog`](https://liquidglass.dev/ko-KR/docs/#dialog) — 대화 상자에서 이름을 편집하세요. 배경이 흐려지고 닫으면 버튼으로 포커스가 돌아갑니다.
- [`lg-tabbar`](https://liquidglass.dev/ko-KR/docs/#tabbar) — 하단 바의 렌즈를 드래그하고 놓아 화면을 전환하세요.
- [`lg-datepicker`](https://liquidglass.dev/ko-KR/docs/#datepicker) — 열을 드래그하거나 방향키를 사용하세요. 휠은 관성으로 움직이며 월별 일수에 맞춰 날짜를 조정합니다.
- [`lg-carousel`](https://liquidglass.dev/ko-KR/docs/#carousel) — 좌우로 밀거나 화살표를 눌러 사진을 바꾸세요. 유리 가장자리에서 이미지가 굴절됩니다.
- [`lg-accordion`](https://liquidglass.dev/ko-KR/docs/#accordion) — 제목을 누르면 별도의 유리 패널이 열립니다. multiple 속성을 추가하면 여러 항목을 함께 열 수 있습니다.
- [`lg-scroll-area`](https://liquidglass.dev/ko-KR/docs/#scroll-area) — 목록을 스크롤하면 내용이 더 있는 쪽의 가장자리만 흐려집니다.
- [`lg-context-menu`](https://liquidglass.dev/ko-KR/docs/#context-menu) — 마우스 오른쪽 버튼을 클릭하거나 길게 누르거나 Shift+F10을 누르세요. Escape를 누르면 포커스가 돌아갑니다.
- [`lg-stepper`](https://liquidglass.dev/ko-KR/docs/#stepper) — 버튼을 길게 누르거나 숫자를 직접 입력하세요.
- [`lg-progress`](https://liquidglass.dev/ko-KR/docs/#progress) — 버튼으로 진행률을 조절하세요. value를 생략하면 대기 애니메이션이 표시됩니다.
- [`lg-checkbox`](https://liquidglass.dev/ko-KR/docs/#checkbox) — 모두 선택하거나 개별 항목을 선택하세요. 일부만 선택하면 가로선이 표시됩니다.
- [`lg-radio-group`](https://liquidglass.dev/ko-KR/docs/#radio-group) — 클릭하거나 방향키를 누르면 선택한 항목으로 렌즈가 이동합니다.
- [`lg-range-slider`](https://liquidglass.dev/ko-KR/docs/#range-slider) — 양쪽 손잡이를 드래그하세요. 두 렌즈가 가까워지면 합쳐지고 멀어지면 분리됩니다.
- [`lg-timepicker`](https://liquidglass.dev/ko-KR/docs/#timepicker) — 시와 분을 스크롤하거나 방향키와 숫자 키로 시간을 설정하세요.
- [`lg-tooltip`](https://liquidglass.dev/ko-KR/docs/#tooltip) — 버튼에 마우스를 올리거나 키보드로 포커스하거나 길게 누르세요. Escape로 닫을 수 있습니다.
- [`lg-spinner`](https://liquidglass.dev/ko-KR/docs/#spinner) — 빛이 움직여 작업 중임을 나타냅니다. 동작 줄이기를 켜면 정지 상태로 표시됩니다.
- [`lg-counter`](https://liquidglass.dev/ko-KR/docs/#counter) — 값을 바꾸면 렌즈 뒤의 숫자가 위아래로 움직입니다.
- [`lg-badge`](https://liquidglass.dev/ko-KR/docs/#badge) — 99를 넘으면 99+로 표시하고 화면 읽기 프로그램은 실제 값을 읽습니다.
- [`lg-toolbar`](https://liquidglass.dev/ko-KR/docs/#toolbar) — 도구를 펼치고 방향키로 이동하세요.
- [`lg-sidebar`](https://liquidglass.dev/ko-KR/docs/#sidebar) — 아이콘만 남기고 접을 수 있습니다. 스크롤하면 가장자리가 흐려집니다.
- [`lg-speed-dial`](https://liquidglass.dev/ko-KR/docs/#speed-dial) — 작업을 펼치고 Esc 키로 기본 버튼에 초점을 되돌리세요.
- [`lg-glass-group`](https://liquidglass.dev/ko-KR/docs/#glass-group) — 간격을 조절하여 세 유리 표면을 합치거나 분리하세요.
- [`lg-swipe-actions`](https://liquidglass.dev/ko-KR/docs/#swipe-actions) — 좌우로 밀거나 메뉴 버튼과 방향키로 작업을 표시하세요.
- [`lg-chip`](https://liquidglass.dev/ko-KR/docs/#chip) — 필터를 여러 개 선택하고 ×로 삭제하세요. 초기화하면 목록이 복원됩니다.
- [`lg-textarea`](https://liquidglass.dev/ko-KR/docs/#textarea) — 메모를 입력하면 다섯 줄까지 늘어나며 글자 수가 표시됩니다.
- [`lg-picker`](https://liquidglass.dev/ko-KR/docs/#picker) — 드래그, 스크롤 또는 방향키로 시간 단위를 선택하세요.
- [`lg-reorder-list`](https://liquidglass.dev/ko-KR/docs/#reorder-list) — 핸들을 끌거나 핸들에 초점을 맞추고 ↑ 또는 ↓ 키로 이동하세요. Esc로 드래그를 취소합니다.
- [`lg-page-control`](https://liquidglass.dev/ko-KR/docs/#page-control) — 표시점을 따라 밀어 미리 보고 손을 놓아 이동하세요. 방향키도 사용할 수 있습니다.
- [`lg-command-palette`](https://liquidglass.dev/ko-KR/docs/#command-palette) — 구성 요소를 검색하고 Enter를 눌러 문서를 여세요. 입력란 밖에서는 ⌘K 또는 Ctrl+K로 열 수 있습니다.
- [`lg-pull-refresh`](https://liquidglass.dev/ko-KR/docs/#pull-refresh) — 목록 맨 위에서 아래로 당겨 버튼이 파란색으로 바뀌면 놓거나 새로고침 버튼을 누르세요.
- [`lg-edit-menu`](https://liquidglass.dev/ko-KR/docs/#edit-menu) — 텍스트를 선택해 복사하거나 강조하세요. Alt+F10으로 메뉴에 초점을 맞춥니다.
- [`lg-morph`](https://liquidglass.dev/ko-KR/docs/#morph) — 글자 크기를 누르면 버튼이 도구 모음으로 바뀝니다. 크기를 조절한 후 닫기 또는 Esc를 누르세요.
- [`lg-spotlight`](https://liquidglass.dev/ko-KR/docs/#spotlight) — 안내를 시작하면 풍경이 하나씩 강조됩니다. 강조된 풍경을 선택하거나 다음으로 이동하세요.
- [`lg-large-title`](https://liquidglass.dev/ko-KR/docs/#large-title) — 목록을 스크롤하면 큰 제목이 작아지면서 유리 탐색 막대 안으로 들어갑니다. 화살표로 처음과 끝으로 이동하세요.
- [`lg-text-magnifier`](https://liquidglass.dev/ko-KR/docs/#text-magnifier) — 글자를 드래그해 선택하면 돋보기가 선택 영역의 끝을 따라갑니다. Esc로 숨길 수 있습니다.
- [`lg-token-input`](https://liquidglass.dev/ko-KR/docs/#token-input) — 목록에서 선택하거나 태그를 입력하고 Enter를 누르세요. 쉼표로 구분한 목록을 붙여넣으면 한 번에 추가됩니다.
- [`lg-calendar`](https://liquidglass.dev/ko-KR/docs/#calendar) — 두 날짜를 선택해 기간을 지정하세요. Page Up과 Page Down으로 달을 바꿀 수 있습니다.
- [`lg-submenu`](https://liquidglass.dev/ko-KR/docs/#submenu) — 파일 메뉴에서 이동할 위치를 선택하세요. 화살표 키로 탐색하고 Esc로 한 단계 돌아갑니다.
- [`lg-selection-list`](https://liquidglass.dev/ko-KR/docs/#selection-list) — 체크박스를 따라 드래그하거나 Shift를 눌러 범위를 선택하세요. 위에 선택한 개수가 표시됩니다.
- [`lg-split-view`](https://liquidglass.dev/ko-KR/docs/#split-view) — 구분선을 드래그하거나 방향키로 폭을 조절하세요. 좁은 화면에서는 앨범과 미리 보기 사이를 전환합니다.
- [`lg-palette`](https://liquidglass.dev/ko-KR/docs/#palette) — 색상 견본을 누르거나 방향키로 선택하세요. 체크 표시와 색상 이름으로 선택을 확인할 수 있습니다.
- [`lg-nav-stack`](https://liquidglass.dev/ko-KR/docs/#nav-stack) — 설정 화면을 열고 왼쪽 가장자리에서 쓸어 넘기거나 Esc를 눌러 돌아가세요. 페이지별 스크롤 위치가 유지됩니다.
- [`lg-image-viewer`](https://liquidglass.dev/ko-KR/docs/#image-viewer) — 사진을 전체 화면으로 엽니다. 두 손가락을 오므리거나 벌리거나 두 번 클릭해 확대 및 축소하고, 확대 후 드래그해 이동합니다. 원래 크기에서 아래로 쓸어내리면 닫힙니다.
- [`lg-control-center`](https://liquidglass.dev/ko-KR/docs/#control-center) — 타일을 열어 설정을 변경하세요. 소리를 끄면 음량 조절이 비활성화되고 다시 켜면 이전 음량이 복원됩니다.
- [`lg-transform-box`](https://liquidglass.dev/ko-KR/docs/#transform-box) — 사진을 드래그해 이동하고 모서리를 드래그해 크기를 조절하세요. 위쪽 핸들로 회전하고 재설정으로 원래 위치, 배율, 각도를 복원할 수 있습니다.
- [`lg-pin-input`](https://liquidglass.dev/ko-KR/docs/#pin-input) — 여섯 자리 숫자를 입력하거나 붙여 넣으세요. 유리 효과가 커서를 따라 움직이고 첫 자리의 0도 그대로 유지됩니다.
- [`lg-split-button`](https://liquidglass.dev/ko-KR/docs/#split-button) — 기본 버튼을 눌러 저장하세요. 화살표를 누르거나 Alt와 아래쪽 화살표 키를 누르면 다른 작업이 표시됩니다.
- [`lg-tabs`](https://liquidglass.dev/ko-KR/docs/#tabs) — 방향키로 패널을 전환하세요. 다른 탭으로 이동해도 각 패널의 설정이 유지됩니다.
- [`lg-media-controls`](https://liquidglass.dev/ko-KR/docs/#media-controls) — 오디오를 재생하고 막대를 드래그해 재생 위치를 확인하세요. 음량과 속도를 조절할 수 있으며 동영상에도 사용할 수 있습니다.
- [`lg-notification-stack`](https://liquidglass.dev/ko-KR/docs/#notification-stack) — 그룹을 열고 알림을 선택해 세부 내용을 확인하세요. 옆으로 밀거나 보관 버튼을 누르면 보관됩니다. 마지막 항목은 복원할 수 있습니다.
- [`lg-dial`](https://liquidglass.dev/ko-KR/docs/#dial) — 음량에는 상한과 하한이 있고 각도는 360°를 넘어 회전합니다. Shift를 누른 채 미세 조정하고 Esc로 드래그를 취소하세요.
- [`lg-panel`](https://liquidglass.dev/ko-KR/docs/#panel) — 콘텐츠를 담는 반투명 유리 카드입니다. 내부 컨트롤에는 `--lg-surface: transparent`를 쓰세요.
- [`lg-navbar`](https://liquidglass.dev/ko-KR/docs/#navbar) — 링크나 버튼으로 구성된 탐색 막대입니다. 유리 표시기는 포인터를 따라 움직이다가 포인터가 막대를 벗어나면 현재 항목(`aria-current="page"`)으로 돌아갑니다.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ko-KR/docs/#menubar) — 메뉴 막대에서 메뉴를 열면 반투명 유리 패널이 나타납니다. 강조 표시가 항목 사이를 부드럽게 이동하며 방향키, Enter, Esc로 메뉴를 조작할 수 있습니다.
- [`lg-toast` / `toast()`](https://liquidglass.dev/ko-KR/docs/#toast) — 토스트는 위에서 미끄러져 내려오며 탄력 있게 늘어납니다. 기본 설정에서는 잠시 후 자동으로 사라집니다. 알림 영역에 `aria-live="polite"`가 설정되어 있어 스크린 리더가 읽던 내용을 마친 뒤 알림을 전달할 수 있습니다.
- [`lg-dock`](https://liquidglass.dev/ko-KR/docs/#dock) — 아이콘 버튼을 배치하는 유리 막대입니다. 확대 렌즈가 포인터나 키보드 포커스를 따라 아이콘 사이를 이동합니다.
- [`lg-lens`](https://liquidglass.dev/ko-KR/docs/#lens) — 불투명한 배경의 콘텐츠를 감싸면 렌즈가 포인터를 따라갑니다. 밖에서는 원래 DOM의 글자를 선택하고 링크를 누를 수 있습니다.

[광학 속성](https://liquidglass.dev/ko-KR/docs/#optics) · [테마](https://liquidglass.dev/ko-KR/docs/#theming) · [접근성](https://liquidglass.dev/ko-KR/docs/#a11y)

## 테마

다음 12개 컴포넌트는 기본적으로 모서리에 부드러운 초타원 곡선을 사용합니다. 윤곽선과 굴절, 그림자에 같은 곡선을 적용합니다.

- 소형 컨트롤 (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- 탐색 및 도구 모음 (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- 패널 (K = 1.46) · `lg-panel`

다른 50개 컴포넌트는 일부에만 이 곡선을 적용합니다. 예를 들어 `lg-sheet`는 위쪽 두 모서리만 부드럽게 처리하고, `lg-split-button`은 양 끝에 곡선을 적용하면서 구분선은 직선으로 유지합니다. 전체 68개 중 62개 컴포넌트에서 모서리 모양을 전환할 수 있습니다.

<details>
<summary>컴포넌트 10개의 곡선 적용 범위</summary>

- [`lg-page-control`](https://liquidglass.dev/ko-KR/docs/#page-control) — 페이지 표시점과 페이지 수를 둘러싼 테두리
- [`lg-pull-refresh`](https://liquidglass.dev/ko-KR/docs/#pull-refresh) — 목록 패널과 새로고침 버튼
- [`lg-morph`](https://liquidglass.dev/ko-KR/docs/#morph) — 접었을 때의 버튼과 펼쳤을 때의 도구 모음
- [`lg-counter`](https://liquidglass.dev/ko-KR/docs/#counter) — 스크롤되는 숫자를 둘러싼 테두리
- [`lg-progress`](https://liquidglass.dev/ko-KR/docs/#progress) — 트랙과 진행 막대. 막대가 짧을 때도 양 끝의 곡선이 유지됩니다.
- [`lg-badge`](https://liquidglass.dev/ko-KR/docs/#badge) — 숫자 배지에만 적용됩니다. 상태 표시점의 모양은 그대로 유지됩니다.
- [`lg-pin-input`](https://liquidglass.dev/ko-KR/docs/#pin-input) — 각 숫자 입력칸과 이동하는 포커스 테두리
- [`lg-spotlight`](https://liquidglass.dev/ko-KR/docs/#spotlight) — 안내 패널과 닫기 버튼. 강조 영역은 계속 대상을 따라갑니다.
- [`lg-text-magnifier`](https://liquidglass.dev/ko-KR/docs/#text-magnifier) — 돋보기 테두리와 확대된 글자 표시 영역
- [`lg-transform-box`](https://liquidglass.dev/ko-KR/docs/#transform-box) — 바깥쪽 패널과 뷰포트. 선택 테두리와 핸들의 모양은 그대로 유지됩니다.

</details>

<details>
<summary>기존 모양을 유지하는 6개 컴포넌트</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

초타원을 기본 지원하지 않는 브라우저에서는 장식 레이어를 다각형으로 잘라 곡선을 표현합니다.

컴포넌트나 상위 요소에 `data-lg-shape="classic"`을 지정하면 이전 모서리 모양으로 돌아갑니다. 하위 요소에 `data-lg-shape="soft"`를 지정하면 상속된 설정을 재정의하고 새 곡선을 적용합니다.

SVG와 WebGL에서 `cornerK`는 CSS `superellipse(K)`에 맞춰 윤곽선을 지정합니다. K는 1~2 범위로 제한되며 `squircle`보다 우선합니다. `curvature`는 빛이 굴절되는 가장자리의 단면 모양을 제어합니다.

## 핵심 API

CSS `filter` 속성으로 요소에 SVG 필터를 적용합니다. 필터 안의 `feDisplacementMap`이 변위 맵에 따라 픽셀을 이동합니다.

`createGlass(element, options)`는 요소 자체의 픽셀 위치를 바꾸는 렌즈를 추가합니다. 렌즈를 이동할 때는 변위 맵을 재사용합니다. 모양이나 광학 설정을 변경하면 새 맵이 필요할 수 있습니다.

이미지 예제 뒤에 `<script type="module">` 태그를 추가하고 그 안에 다음 코드를 넣으세요. 렌즈가 `x = 120` 위치로 이동합니다. 이미지를 두 번 클릭하면 렌즈가 사라집니다.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 캐시할 맵의 너비와 높이를 CSS 픽셀 단위로 지정합니다. 기본값은 각각 0이며 렌즈의 너비와 높이를 따릅니다. 크기를 고정하면 렌즈를 늘릴 때 맵을 재사용할 수 있습니다.
- `mapRadius` — 캐시할 맵의 모서리 반경을 CSS 픽셀 단위로 지정합니다. 기본값 −1은 렌즈의 모서리 반경을 따릅니다.
- `mapScale` — CSS 픽셀당 맵의 픽셀 수입니다. 기본값 0은 기기 픽셀 비율을 사용합니다. 상한은 2이며 표면이 크면 더 낮아집니다.

`renderLensMap(options, scale, encoding)`은 `{ canvas, width, height, scale }` 객체를 반환합니다. 두 렌더러는 `canvas`에 그린 변위 맵을 사용합니다. `document`가 없는 환경에서는 캔버스 값이 `null`입니다. `engine`의 값은 `blink`, `webkit`, `gecko`, `unknown` 중 하나입니다.

`scale`의 기본값은 1입니다. 단일 렌즈에서 `cornerK: 2`와 `squircle: true`는 모두 지수가 4인 초타원을 만듭니다.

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

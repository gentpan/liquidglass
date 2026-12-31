// README-specific copy. The guides also use the site and component dictionaries.
export const readme = {
  zh: {
    try: "将下面的代码保存为 HTML 文件，用浏览器打开。按住开关，白色滑钮就会放大并变成玻璃透镜，折射下方的轨道。",
    files: "如何选择引入的文件",
    pin: "官网托管的文件会随部署更新。要固定版本，请自行托管某次提交中的文件。如果应用使用服务端渲染，请在客户端加载组件。",
    photo: "将这段代码添加到第一个示例下方，把 `photo.jpg` 换成自己的图片地址。",
    menu: "雪山背景上的玻璃菜单栏、展开的“编辑”菜单和 Dock",
    components: {
      slider: "滑块使用原生范围输入控件。按住时，玻璃滑钮会轻微折射下方的轨道，仍能看清填充部分的边界。",
      menubar: "菜单栏中的菜单以磨砂玻璃面板展开，高亮区域在菜单项之间滑动。可用方向键、Enter 和 Esc 操作。"
    },
    lens: "在图片示例后添加一对 `<script type=\"module\">` 和 `</script>` 标签，将下面的代码放在标签之间。透镜会移到 `x = 120` 的位置。双击图片即可移除透镜。",
    video: "将 `glass-webgl.js` 和 `liquid-glass.js` 放在同一目录，从前者导入 `createGlassRenderer`。调用 `renderer.start()` 连续渲染，或用 `renderer.render()` 绘制单帧。重绘源画布后，请在下一帧前调用 `renderer.markSourceDirty()`。用 `renderer.setSource(next)` 切换来源，用 `renderer.destroy()` 释放资源。",
    install: "运行前请查看[安装脚本](../install-skill.sh)。也可以将[技能目录](../skill/liquid-glass-web)复制到编程助手的 `skills` 目录。",
    prompt: "试着请助手在首屏图片上添加一个玻璃导航栏，并检查能否只用键盘选中并打开每个链接。",
    dev: "本地开发",
    build: "在 `assets/locales/` 修改网站译文，在 `scripts/languages.mjs` 修改搜索摘要。修改 README 译文请编辑 `scripts/readme.mjs`，调整模板请编辑 `scripts/guides.mjs`。运行 `npm run build` 重新生成页面和指南，再用 `npm run check:build` 检查生成的文件是否最新。",
    sync: "修改组件库后，运行 `scripts/sync-skill.sh` 同步技能目录中的副本。提交前运行 `npm run check:sync` 和 `npm run check:types`。",
    rights: "演示壁纸的版权归各自权利人所有，不在代码的 MIT 许可范围内。"
  },
  "zh-TW": {
    try: "將下方程式碼存成 HTML 檔案，再用瀏覽器開啟。按住開關時，白色滑鈕會放大並變成玻璃透鏡，讓下方的軌道呈現折射效果。",
    files: "該載入哪個檔案？",
    pin: "官網提供的檔案會隨部署更新。若要固定版本，請自行託管特定提交中的檔案。若應用程式採用伺服器端算繪，請在用戶端載入元件。",
    photo: "將這段程式碼加在第一個範例下方，並將 `photo.jpg` 換成自己的圖片網址。",
    menu: "雪山背景上的玻璃選單列、展開的「編輯」選單與 Dock",
    components: {
      switch: "開關使用原生核取方塊。按住開關時，白色滑鈕會變成玻璃透鏡，折射下方的軌道。",
      slider: "滑桿使用原生範圍輸入元件。按住時，玻璃滑鈕下方的軌道會略微折射，仍可看清填色範圍。",
      segmented: "一組單選按鈕，可用方向鍵切換選項。玻璃透鏡會滑向選取的項目，移動得越快，拉伸幅度越大。",
      menubar: "選單列中的選單會以霧面玻璃面板展開，反白區域會在選項間滑動。可用方向鍵、Enter 和 Esc 操作。",
      dock: "放置圖示按鈕的玻璃工具列。放大鏡會跟著指標或鍵盤焦點在圖示間移動。",
      toast: "提示訊息從上方滑入，停下時會輕輕回彈，預設會自動消失。提示區域設有 `aria-live=\"polite\"`，螢幕閱讀器可以在讀完目前的內容後再讀出提示。",
      navbar: "導覽列由連結或按鈕組成。玻璃指示器會跟著指標移動，指標離開後就會回到目前的項目（`aria-current=\"page\"`）。"
    },
    lens: "在圖片範例後方加入 `<script type=\"module\">`，將下方程式碼放在這個標籤內。透鏡會移至 `x = 120` 的位置。按兩下圖片即可移除透鏡。",
    video: "將 `glass-webgl.js` 與 `liquid-glass.js` 放在同一個目錄，從前者匯入 `createGlassRenderer`。呼叫 `renderer.start()` 可連續算繪，`renderer.render()` 則只繪製一個影格。重繪來源畫布後，請在下一個影格前呼叫 `renderer.markSourceDirty()`。用 `renderer.setSource(next)` 切換來源，用 `renderer.destroy()` 釋放資源。",
    install: "執行前請先檢閱[安裝指令碼](../install-skill.sh)。也可以將[技能目錄](../skill/liquid-glass-web)複製到程式設計助手的 `skills` 目錄。",
    prompt: "可以這樣請助手操作：「在首頁主圖上加入玻璃導覽列，並確認使用鍵盤就能逐一選取及開啟連結。」",
    dev: "本機開發",
    build: "在 `assets/locales/` 編輯網站譯文，在 `scripts/languages.mjs` 編輯搜尋摘要。README 專用的譯文放在 `scripts/readme.mjs`，範本則在 `scripts/guides.mjs`。執行 `npm run build` 重新產生網頁和指南，再用 `npm run check:build` 檢查產生的檔案是否為最新版本。",
    sync: "修改程式庫後，請執行 `scripts/sync-skill.sh` 更新技能目錄中的副本。提交前請執行 `npm run check:sync` 和 `npm run check:types`。",
    rights: "示範用桌布的著作權屬於各自的權利人，程式碼的 MIT 授權條款不適用於這些桌布。"
  },
  ja: {
    try: "次のコードを HTML ファイルとして保存し、ブラウザーで開きます。スイッチを押し続けると、白いつまみが大きくなってガラスのレンズに変わり、下のトラックが屈折して見えます。",
    files: "読み込むファイルの選び方",
    pin: "公式サイトのファイルはデプロイのたびに更新されます。バージョンを固定する場合は、特定のコミットから取得したファイルを自分のサーバーで配信してください。サーバーサイドレンダリングを使う場合は、クライアント側でコンポーネントを読み込みます。",
    photo: "最初の例の下に次のコードを追加し、`photo.jpg` を使いたい画像の URL に置き換えます。",
    menu: "雪山を背景にしたガラスのメニューバー、開いた「編集」メニュー、Dock",
    components: {
      slider: "標準の範囲入力を使ったスライダーです。押している間、ガラスのつまみの下でトラックがわずかに屈折します。塗りつぶしの境界で現在の値を確認できます。",
      navbar: "リンクやボタンが並ぶナビゲーションバーです。ガラスのインジケーターはポインターを追い、バーから離れると現在の項目（`aria-current=\"page\"`）に戻ります。",
      menubar: "メニューバーの各メニューがすりガラスのパネルとして開き、項目の間をハイライトが滑らかに移動します。矢印キー、Enter キー、Esc キーで操作できます。"
    },
    lens: "画像の例の後に `<script type=\"module\">` タグを追加し、その中に次のコードを記述します。レンズが `x = 120` の位置に移動します。画像をダブルクリックするとレンズが消えます。",
    video: "`glass-webgl.js` と `liquid-glass.js` を同じフォルダーに置き、前者から `createGlassRenderer` をインポートします。連続描画には `renderer.start()`、1 フレームだけ描画するには `renderer.render()` を使います。入力側のキャンバスを描き直したら、次のフレームの前に `renderer.markSourceDirty()` を呼び出します。`renderer.setSource(next)` で入力を切り替え、`renderer.destroy()` でリソースを解放します。",
    install: "実行前に[インストールスクリプト](../install-skill.sh)を確認してください。[スキルのフォルダー](../skill/liquid-glass-web)をエージェントの `skills` フォルダーにコピーすることもできます。",
    prompt: "「メイン画像の上にガラスのナビゲーションバーを追加し、キーボードだけで各リンクを選んで開けることを確認してください」と依頼してみてください。",
    dev: "ローカルでの開発",
    build: "サイトの翻訳は `assets/locales/`、検索用の説明文は `scripts/languages.mjs` で編集します。README 専用の訳文は `scripts/readme.mjs`、テンプレートは `scripts/guides.mjs` にあります。`npm run build` でページとガイドを再生成し、`npm run check:build` で更新漏れを確認します。",
    sync: "ライブラリの変更後に `scripts/sync-skill.sh` でスキル内のコピーを更新します。変更を提出する前に `npm run check:sync` と `npm run check:types` を実行してください。",
    rights: "デモの壁紙の権利はそれぞれの権利者に帰属し、コードの MIT ライセンスの対象外です。",
    images: "画像にガラス効果を重ねる"
  },
  ko: {
    try: "아래 코드를 HTML 파일로 저장하고 브라우저에서 여세요. 스위치를 누르고 있으면 흰색 손잡이가 커지면서 유리 렌즈로 변하고 그 아래 트랙이 굴절되어 보입니다.",
    files: "어떤 파일을 불러와야 하나요?",
    pin: "공식 사이트의 파일은 배포할 때마다 갱신됩니다. 버전을 고정하려면 특정 커밋의 파일을 직접 호스팅하세요. 서버 사이드 렌더링을 사용하는 앱에서는 클라이언트에서 컴포넌트를 불러오세요.",
    photo: "첫 번째 예제 아래에 다음 코드를 추가하고 `photo.jpg`를 사용할 이미지의 URL로 바꾸세요.",
    menu: "설산을 배경으로 한 유리 메뉴 막대와 펼쳐진 편집 메뉴, Dock",
    components: {
      switch: "기본 체크박스를 사용한 스위치입니다. 스위치를 누르고 있으면 흰색 손잡이가 유리 렌즈로 변해 아래 트랙이 굴절되어 보입니다.",
      button: "유리 버튼을 누르면 모양이 살짝 변합니다. `href`를 지정하면 링크로 표시됩니다.",
      navbar: "링크나 버튼으로 구성된 탐색 막대입니다. 유리 표시기는 포인터를 따라 움직이다가 포인터가 막대를 벗어나면 현재 항목(`aria-current=\"page\"`)으로 돌아갑니다.",
      menubar: "메뉴 막대에서 메뉴를 열면 반투명 유리 패널이 나타납니다. 강조 표시가 항목 사이를 부드럽게 이동하며 방향키, Enter, Esc로 메뉴를 조작할 수 있습니다.",
      toast: "토스트는 위에서 미끄러져 내려오며 탄력 있게 늘어납니다. 기본 설정에서는 잠시 후 자동으로 사라집니다. 알림 영역에 `aria-live=\"polite\"`가 설정되어 있어 스크린 리더가 읽던 내용을 마친 뒤 알림을 전달할 수 있습니다."
    },
    lens: "이미지 예제 뒤에 `<script type=\"module\">` 태그를 추가하고 그 안에 다음 코드를 넣으세요. 렌즈가 `x = 120` 위치로 이동합니다. 이미지를 두 번 클릭하면 렌즈가 사라집니다.",
    video: "`glass-webgl.js`와 `liquid-glass.js`를 같은 폴더에 두고 `glass-webgl.js`에서 `createGlassRenderer`를 가져오세요. 연속으로 렌더링하려면 `renderer.start()`를, 한 프레임만 그리려면 `renderer.render()`를 호출하세요. 원본 캔버스를 다시 그린 뒤 다음 프레임 전에 `renderer.markSourceDirty()`를 호출하세요. `renderer.setSource(next)`로 소스를 바꾸고 `renderer.destroy()`로 리소스를 해제합니다.",
    install: "실행하기 전에 [설치 스크립트](../install-skill.sh)를 확인하세요. [스킬 폴더](../skill/liquid-glass-web)를 에이전트의 `skills` 폴더에 직접 복사해도 됩니다.",
    prompt: "에이전트에게 “메인 이미지 위에 유리 탐색 막대를 추가하고 키보드만으로 각 링크를 선택하고 열 수 있는지 확인해 줘”라고 요청해 보세요.",
    dev: "로컬 개발",
    build: "사이트 번역은 `assets/locales/`에서, 검색 결과에 표시할 설명은 `scripts/languages.mjs`에서 수정합니다. README 전용 문구는 `scripts/readme.mjs`에, 템플릿은 `scripts/guides.mjs`에 있습니다. `npm run build`로 페이지와 가이드를 다시 생성한 뒤 `npm run check:build`로 누락된 변경 사항이 있는지 확인하세요.",
    sync: "라이브러리를 수정한 뒤 `scripts/sync-skill.sh`를 실행해 스킬 폴더의 사본을 갱신하세요. 변경 사항을 제출하기 전에 `npm run check:sync`와 `npm run check:types`를 실행하세요.",
    rights: "데모 배경 이미지의 저작권은 각 권리자에게 있으며 코드의 MIT 라이선스는 해당 이미지에 적용되지 않습니다.",
    images: "이미지 위에 유리 효과 적용하기"
  },
  es: {
    try: "Guarda el ejemplo en un archivo HTML y ábrelo en el navegador. Mantén pulsado el interruptor. El botón blanco se agranda y se convierte en una lente de cristal que refracta la pista que hay debajo.",
    files: "Qué archivo elegir",
    pin: "Los archivos de la web oficial se actualizan con cada despliegue. Para fijar una versión, aloja los archivos de un commit concreto en tu servidor. Si la aplicación se renderiza en el servidor, carga los componentes en el cliente.",
    photo: "Añade este código debajo del primer ejemplo y sustituye `photo.jpg` por la URL de tu imagen.",
    menu: "Barra de menús de cristal, menú Edición abierto y Dock sobre un paisaje nevado",
    components: {
      slider: "El deslizador usa un control de rango nativo. Al mantenerlo pulsado, la pista se refracta ligeramente bajo el botón de cristal y se sigue viendo hasta dónde llega el relleno.",
      button: "Botón de cristal que se comprime ligeramente al pulsarlo. Si le asignas `href`, se muestra como enlace.",
      menubar: "Los menús de la barra se abren en paneles de cristal esmerilado. El resaltado se desliza de una opción a otra. Usa las flechas, Intro y Esc para navegar."
    },
    lens: "Coloca este código dentro de un bloque `<script type=\"module\">` después del ejemplo de la foto. La lente se desplaza hasta `x = 120`. Haz doble clic en la foto para quitarla.",
    video: "Guarda `glass-webgl.js` y `liquid-glass.js` en la misma carpeta e importa `createGlassRenderer` del primero. Usa `renderer.start()` para renderizar de forma continua o `renderer.render()` para dibujar un solo fotograma. Si vuelves a dibujar en el lienzo de origen, llama a `renderer.markSourceDirty()` antes del siguiente fotograma. Usa `renderer.setSource(next)` para cambiar de fuente y `renderer.destroy()` para liberar recursos.",
    install: "Revisa el [script de instalación](../install-skill.sh) antes de ejecutarlo. También puedes copiar la [carpeta de la habilidad](../skill/liquid-glass-web) al directorio `skills` de tu agente.",
    prompt: "Pide al agente que añada una barra de navegación de cristal sobre la imagen de portada y compruebe que se puede acceder a cada enlace y abrirlo solo con el teclado.",
    dev: "Desarrollo local",
    build: "Edita las traducciones del sitio en `assets/locales/` y las descripciones para buscadores en `scripts/languages.mjs`. Los textos propios del README están en `scripts/readme.mjs` y la plantilla en `scripts/guides.mjs`. Ejecuta `npm run build` para regenerar las páginas y guías, y `npm run check:build` para comprobar que están al día.",
    sync: "Si modificas la biblioteca, ejecuta `scripts/sync-skill.sh` para actualizar las copias de la habilidad. Antes de enviar los cambios, ejecuta `npm run check:sync` y `npm run check:types`.",
    rights: "Los fondos de pantalla de las demostraciones pertenecen a sus respectivos titulares y quedan fuera de la licencia MIT del código."
  },
  fr: {
    try: "Enregistrez cet exemple dans un fichier HTML et ouvrez-le dans votre navigateur. Maintenez l’interrupteur enfoncé. Le bouton blanc grossit et se transforme en lentille de verre qui réfracte la piste en dessous.",
    files: "Quel fichier choisir ?",
    pin: "Les fichiers du site officiel sont mis à jour à chaque déploiement. Pour conserver une version précise, hébergez vous-même les fichiers d’un commit donné. Si le rendu se fait côté serveur, chargez les composants côté client.",
    photo: "Ajoutez ce code à la suite du premier exemple et remplacez `photo.jpg` par l’URL de votre image.",
    menu: "Barre de menus en verre, menu Édition ouvert et Dock devant des sommets enneigés",
    components: {
      slider: "Ce curseur utilise un champ natif de type `range`. Quand vous le maintenez enfoncé, la piste se déforme légèrement sous le bouton en verre. La limite de la zone remplie reste visible.",
      dock: "Barre en verre regroupant des boutons avec des icônes. La loupe suit le pointeur ou le focus du clavier."
    },
    lens: "Placez ce code dans un bloc `<script type=\"module\">` après l’exemple de la photo. La lentille se déplace jusqu’à `x = 120`. Double-cliquez sur la photo pour la retirer.",
    video: "Placez `glass-webgl.js` et `liquid-glass.js` dans le même dossier et importez `createGlassRenderer` depuis le premier fichier. Appelez `renderer.start()` pour un rendu continu ou `renderer.render()` pour une seule image. Après avoir redessiné le contenu du canevas source, appelez `renderer.markSourceDirty()` avant l’image suivante. Utilisez `renderer.setSource(next)` pour changer de source et `renderer.destroy()` pour libérer les ressources.",
    install: "Consultez le [script d’installation](../install-skill.sh) avant de l’exécuter. Vous pouvez aussi copier le [dossier de la compétence](../skill/liquid-glass-web) dans le répertoire `skills` de votre agent.",
    prompt: "Demandez par exemple à l’agent d’ajouter une barre de navigation en verre sur l’image d’accueil et de vérifier que chaque lien est accessible et activable au clavier.",
    dev: "Développement local",
    build: "Modifiez les traductions du site dans `assets/locales/` et les descriptions destinées aux moteurs de recherche dans `scripts/languages.mjs`. Les textes propres au README se trouvent dans `scripts/readme.mjs` et le modèle dans `scripts/guides.mjs`. Exécutez `npm run build` pour régénérer les pages et les guides, puis `npm run check:build` pour vérifier qu’ils sont à jour.",
    sync: "Après avoir modifié la bibliothèque, lancez `scripts/sync-skill.sh` pour actualiser les copies intégrées à la compétence. Exécutez `npm run check:sync` et `npm run check:types` avant de soumettre vos modifications.",
    rights: "Les fonds d’écran des démonstrations appartiennent à leurs propriétaires respectifs et ne sont pas couverts par la licence MIT du code."
  },
  de: {
    try: "Speichere das Beispiel als HTML-Datei und öffne sie im Browser. Halte den Schalter gedrückt. Der weiße Schieber vergrößert sich und wird zu einer Glaslinse, die die Spur darunter verzerrt.",
    files: "Welche Datei brauche ich?",
    pin: "Die Dateien auf der Website werden bei jeder Veröffentlichung aktualisiert. Für eine feste Version hostest du die Dateien eines bestimmten Commits selbst. Bei serverseitigem Rendering lädst du die Komponenten im Browser.",
    photo: "Füge diesen Code unter dem ersten Beispiel ein und ersetze `photo.jpg` durch die URL deines Bildes.",
    menu: "Gläserne Menüleiste mit geöffnetem Menü „Bearbeiten“ und Dock vor verschneiten Bergen",
    components: {
      switch: "Der Schalter verwendet ein natives Kontrollkästchen. Hältst du ihn gedrückt, wird der weiße Schieber zu einer Glaslinse, die die Spur darunter verzerrt.",
      slider: "Der Schieberegler verwendet ein natives Eingabefeld vom Typ `range`. Die Glaslinse verzerrt die Spur nur leicht. So bleibt erkennbar, wie weit der Balken gefüllt ist.",
      menubar: "Die Menüs der Leiste öffnen sich als Milchglasflächen. Die Markierung gleitet von Eintrag zu Eintrag. Zur Bedienung kannst du die Pfeiltasten, die Eingabetaste und Esc verwenden."
    },
    lens: "Füge den Code nach dem Fotobeispiel in einen `<script type=\"module\">`-Block ein. Die Linse bewegt sich zu `x = 120`. Mit einem Doppelklick auf das Foto entfernst du sie.",
    video: "Lege `glass-webgl.js` und `liquid-glass.js` im selben Verzeichnis ab und importiere `createGlassRenderer` aus der ersten Datei. Mit `renderer.start()` startest du die Render-Schleife, mit `renderer.render()` zeichnest du ein einzelnes Bild. Wenn du den Quell-Canvas neu zeichnest, rufe vor dem nächsten Bild `renderer.markSourceDirty()` auf. Mit `renderer.setSource(next)` wechselst du die Quelle und mit `renderer.destroy()` gibst du Ressourcen frei.",
    install: "Prüfe das [Installationsskript](../install-skill.sh), bevor du es ausführst. Du kannst auch den [Skill-Ordner](../skill/liquid-glass-web) in das Verzeichnis `skills` deines Agenten kopieren.",
    prompt: "Bitte den Agenten zum Beispiel darum, eine gläserne Navigationsleiste über das Titelbild zu legen und zu prüfen, ob sich alle Links mit der Tastatur auswählen und öffnen lassen.",
    dev: "Lokale Entwicklung",
    build: "Die Übersetzungen der Website liegen in `assets/locales/`, die Beschreibungen für Suchmaschinen in `scripts/languages.mjs`. Texte speziell für die README findest du in `scripts/readme.mjs`, die Vorlage in `scripts/guides.mjs`. Erzeuge die Seiten und Anleitungen mit `npm run build` neu und prüfe mit `npm run check:build`, ob alle Dateien aktuell sind.",
    sync: "Aktualisiere nach Änderungen an der Bibliothek die Kopien im Skill mit `scripts/sync-skill.sh`. Führe vor dem Einreichen `npm run check:sync` und `npm run check:types` aus.",
    rights: "Die Rechte an den Hintergrundbildern der Demos liegen bei den jeweiligen Rechteinhabern. Die MIT-Lizenz des Codes gilt für diese Bilder nicht.",
    intro: "Mit den 15 Webkomponenten von Liquid Glass erstellst du Menüs, Schalter und Linsen mit Glaseffekt ohne externe Abhängigkeiten. Passe die Lichtbrechung in Chrome, Safari oder Firefox an und kopiere den HTML-Code."
  },
  pt: {
    try: "Salve o exemplo em um arquivo HTML e abra-o no navegador. Mantenha o interruptor pressionado. O botão branco aumenta de tamanho e se transforma em uma lente de vidro que refrata a trilha abaixo dele.",
    files: "Qual arquivo usar?",
    pin: "Os arquivos hospedados no site oficial são atualizados a cada implantação. Para manter uma versão fixa, hospede os arquivos de um commit específico no seu servidor. Se o aplicativo usar renderização no servidor, carregue os componentes no cliente.",
    photo: "Adicione este código abaixo do primeiro exemplo e substitua `photo.jpg` pelo endereço da sua imagem.",
    menu: "Barra de menus de vidro com o menu Editar aberto e o Dock sobre uma paisagem de montanhas nevadas",
    components: {
      switch: "O interruptor usa uma caixa de seleção nativa. Enquanto você o mantém pressionado, o botão branco vira uma lente de vidro que refrata a trilha abaixo dele.",
      button: "Botão de vidro que se comprime levemente ao ser pressionado. Se você definir `href`, ele será exibido como um link.",
      menubar: "Os menus da barra se abrem em painéis de vidro fosco. O destaque desliza de um item para outro. Use as setas, Enter e Esc para navegar."
    },
    lens: "Coloque este código em um bloco `<script type=\"module\">` depois do exemplo da foto. A lente se desloca até `x = 120`. Clique duas vezes na foto para remover a lente.",
    video: "Mantenha `glass-webgl.js` e `liquid-glass.js` na mesma pasta e importe `createGlassRenderer` do primeiro arquivo. Use `renderer.start()` para renderizar continuamente ou `renderer.render()` para desenhar um único quadro. Depois de redesenhar o canvas de origem, chame `renderer.markSourceDirty()` antes do próximo quadro. Use `renderer.setSource(next)` para trocar a origem e `renderer.destroy()` para liberar recursos.",
    install: "Confira o [script de instalação](../install-skill.sh) antes de executá-lo. Você também pode copiar a [pasta da skill](../skill/liquid-glass-web) para o diretório `skills` do agente.",
    prompt: "Experimente pedir ao agente que adicione uma barra de navegação de vidro sobre a imagem de destaque e verifique se é possível selecionar e abrir cada link usando apenas o teclado.",
    dev: "Desenvolvimento local",
    build: "Edite as traduções do site em `assets/locales/` e as descrições para os mecanismos de busca em `scripts/languages.mjs`. Os textos específicos do README ficam em `scripts/readme.mjs` e o modelo fica em `scripts/guides.mjs`. Execute `npm run build` para gerar novamente as páginas e os guias e `npm run check:build` para verificar se estão atualizados.",
    sync: "Após alterar a biblioteca, execute `scripts/sync-skill.sh` para atualizar as cópias na pasta da skill. Antes de enviar as alterações, execute `npm run check:sync` e `npm run check:types`.",
    rights: "Os papéis de parede das demonstrações pertencem aos respectivos titulares e estão fora do escopo da licença MIT do código."
  },
  it: {
    try: "Salva l’esempio in un file HTML e aprilo nel browser. Tieni premuto l’interruttore. Il pulsante bianco si ingrandisce e diventa una lente di vetro che rifrange la traccia sottostante.",
    files: "Quale file usare?",
    pin: "I file sul sito ufficiale vengono aggiornati a ogni pubblicazione. Per usare una versione fissa, ospita sul tuo server i file di un commit specifico. Se l’applicazione usa il rendering lato server, carica i componenti sul client.",
    photo: "Aggiungi questo codice sotto il primo esempio e sostituisci `photo.jpg` con l’URL della tua immagine.",
    menu: "Barra dei menu in vetro con il menu Modifica aperto e Dock sullo sfondo di montagne innevate",
    components: {
      slider: "Il cursore usa un campo nativo di tipo `range`. Quando lo tieni premuto, la lente di vetro deforma appena la traccia, lasciando visibile il limite della parte colorata.",
      button: "Pulsante di vetro che si comprime leggermente quando lo premi. Se imposti `href`, viene visualizzato come link.",
      menubar: "I menu della barra si aprono in pannelli di vetro satinato. L’evidenziazione scorre da una voce all’altra. Usa i tasti freccia, Invio ed Esc per spostarti nei menu."
    },
    lens: "Inserisci questo codice in un blocco `<script type=\"module\">` dopo l’esempio della foto. La lente si sposta fino a `x = 120`. Fai doppio clic sulla foto per rimuovere la lente.",
    video: "Salva `glass-webgl.js` e `liquid-glass.js` nella stessa cartella e importa `createGlassRenderer` dal primo file. Usa `renderer.start()` per il rendering continuo o `renderer.render()` per disegnare un singolo fotogramma. Dopo aver ridisegnato il contenuto del canvas di origine, chiama `renderer.markSourceDirty()` prima del fotogramma successivo. Usa `renderer.setSource(next)` per cambiare sorgente e `renderer.destroy()` per liberare le risorse.",
    install: "Controlla lo [script di installazione](../install-skill.sh) prima di eseguirlo. Puoi anche copiare la [cartella della skill](../skill/liquid-glass-web) nella directory `skills` del tuo agente.",
    prompt: "Prova a chiedere all’agente di aggiungere una barra di navigazione in vetro sopra l’immagine di copertina e verificare che ogni link sia selezionabile e apribile con la sola tastiera.",
    dev: "Sviluppo locale",
    build: "Modifica le traduzioni del sito in `assets/locales/` e le descrizioni per i motori di ricerca in `scripts/languages.mjs`. I testi specifici del README si trovano in `scripts/readme.mjs` e il modello in `scripts/guides.mjs`. Esegui `npm run build` per rigenerare le pagine e le guide, poi `npm run check:build` per verificare che siano aggiornate.",
    sync: "Dopo aver modificato la libreria, esegui `scripts/sync-skill.sh` per aggiornare le copie nella cartella della skill. Prima di inviare le modifiche, esegui `npm run check:sync` e `npm run check:types`.",
    rights: "Gli sfondi delle demo appartengono ai rispettivi titolari e sono esclusi dalla licenza MIT del codice."
  }
};

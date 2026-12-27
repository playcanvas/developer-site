# Japanese Style Guide

How to write and review the Japanese pages in `i18n/ja/docusaurus-plugin-content-docs/current/`. It applies to people and to agents, to new translations and to edits of existing pages.

The rules come from two sources:

- The translation guides used for the Physics, ECS, User Interface and Animation chapters, which were rewritten and translated in late 2026. Their Japanese pages are the best examples of the house style.
- A count, on 15 December 2026, of how all 712 Japanese pages write each term. Where the existing pages disagree with each other, the guide usually picks the form most pages already use, and says so where it doesn't.

Many older pages were machine translated without a shared glossary, so they don't all follow this guide yet. When this guide and an existing page disagree, follow the guide.

## Translating a Page

Translate the English faithfully and completely. Don't add, drop, reorder or improve content. If the English is wrong, fix the English page too.

Translate the meaning, not the words. English idioms rarely survive a literal translation:

| English | Wrong | Right |
| --- | --- | --- |
| A script is required to cook up this behavior. | この動作をクックアップするには | この動作を実装するにはスクリプトが必要です。 |
| You don't want the animation to pop. | 突然変わりが生じる | アニメーションが不自然に切り替わらないようにします。 |
| Blend back on key release. | キーのリリースで | キーを離すと元のアニメーションにブレンドして戻します。 |
| PlayCanvas supports WebGPU out of the box. | 箱から出してすぐに | PlayCanvasは標準でWebGPUに対応しています。 |
| Under the hood, the engine uses WebGL2. | フードの下で | エンジンの内部ではWebGL2を使用しています。 |
| The normal rate limit | 法線のレート制限 | 通常のレート制限 |

The last row is a false friend: 法線 is a surface normal. Check that each technical term means the same thing in context.

### What Stays the Same

The Japanese page has the same structure as the English page: the same headings in the same order, the same tables with the same rows and columns, the same code blocks, images, admonitions and MDX components.

Copy these exactly:

- Code, except comments (see [Code comments](#code-comments)). Strings in code stay in English, including on-screen text in live examples.
- Inline code (`` `...` ``).
- Link targets, with their trailing slash and `#anchor`, and image paths.
- `import` lines, MDX components and their props, `<Tabs>` and `<TabItem>` values and labels, `<EngineExample>` ids and titles.
- The fence info string of code blocks, such as `javascript` or `js live-example`.
- Admonition types (`:::note`, `:::warning` and so on).

### What Stays in English

- **Editor and app UI labels**, in bold exactly as the English page writes them: `**Add Component**`, `**Launch**`, `**+ LAYER**`. The interface is in English only, so readers need the exact text to find the control.
- **Messages the software prints or returns**, such as REST API error messages (`Project not found`, `Unauthorized`) and console messages. Readers match them against what they see.
- **Code names**: classes, methods, properties, events, tags, attributes, file names. In link text too: `[AnimTrack](...)`, ``[`<pc-anim>`](...)``.
- **Product names**: PlayCanvas, SuperSplat, SuperSplat Editor, SuperSplat Viewer, Web Components, PCUI, React, and third-party products and formats (WebXR, GLB, FBX, CSS, HTML).
- **Tab labels** in code tabs: Engine, Editor, React, Web Components.
- The **Type column** of Web Components attribute tables (Boolean, Number, Enum and so on). `npm run check:web-components` enforces this.
- The endpoint name in **REST API page titles**, after a Japanese resource name: `アプリ - Download app`.

### Translate

- Front matter `title` and `description`. A page's `title` is usually also its sidebar label, so keep it short and use the same Japanese title wherever a sentence links to the page by name.
- Headings, prose, list items and admonition content.
- Prose table cells. Keep cells that hold code or values.
- Image alt text.
- Link text, except code names.

## Headings and Anchors

Anchors are in English in every locale. Every Japanese heading ends with the same `{#id}` as the English heading:

```md
## ESMスクリプトの作成 {#creating-esm-scripts}
```

If the English heading has no explicit id, derive one from the English heading text in lowercase kebab-case, the way Docusaurus does, and consider adding it to the English page too. Without an id, a Japanese heading gets a Japanese slug, and links into the page from outside break.

Link to sections with the English anchor only. Write a heading-named link in its natural Japanese.

Common headings:

| English | Japanese |
| --- | --- |
| See Also | 関連情報 `{#see-also}` |
| Getting Started (page title) | はじめに |
| Overview | 概要 |
| Troubleshooting | トラブルシューティング |
| Examples | 例 |
| Next Steps | 次のステップ |

## Markdown Traps

**Bold next to Japanese punctuation.** CommonMark won't open or close `**` between a Japanese character and punctuation, and the page then shows literal asterisks:

- Never write `**…。**` or `**「…」**`. Put 。 and 「」 outside the bold.
- If a bold span starts or ends with punctuation or a symbol (`+`, `(`, `)`, `.`, `` ` ``), put a half-width space between the `**` and the Japanese next to it: `を **+ LAYER** で`.
- A bold lead-in sentence in a list item takes a half-width space after the closing `**`: `- **すべてのループで。** ループする…`.

**MDX characters.** Don't put `{`, `}` or `<` in prose outside backticks. MDX reads them as code.

**Encoding.** Japanese files are UTF-8. Never round-trip them through PowerShell `Get-Content` and `Set-Content`, which corrupts Japanese text.

## Writing Style

- Use です・ます throughout. Every page already does.
- Write instructions as 〜します or 〜してください. Mirror the English verb: select is 選択します, click is クリックします.
- Write these in kana, as almost every page already does: できます, ください, など, こと.
- Keep sentences short and plain. Prefer the active voice, like the English.

### Spacing

Don't put spaces between Japanese and English words, numbers, inline code or bold text:

```md
AnimTrackは`speed`の値を使います。**Add Component**を選択します。
```

About 80% of the places where Japanese meets English in existing pages already have no space, and the rewritten chapters almost never use one. The only exception is the bold rule in [Markdown traps](#markdown-traps).

### Punctuation

- In Japanese sentences, use full-width 、。（）「」：！. Use half-width characters in code, numbers, URLs and English-only text.
- An English gloss after a Japanese term takes a half-width space and half-width brackets, as in page titles and the Glossary page: ヒエラルキーパネル (Hierarchy), 通常 (Normal). Brackets around Japanese text are full-width.
- Use 「」 to quote words or messages in prose. UI labels are bold and code is in backticks, so neither needs 「」.
- End a sentence that introduces a list with ： or 。, never a half-width colon.
- Write katakana compounds without 中黒 or spaces: アセットパイプライン, not アセット・パイプライン.

### Numbers and Units

Use half-width digits. Keep numbers, units and values exactly as the English writes them: `0.4`, `1280 × 720`, `60 fps`.

## Long Vowels

Words ending in -er, -or or -ar take ー. Words ending in -y or -ture don't. This is the convention of the Microsoft Japanese style guide, which a lot of Japanese software documentation follows. It needs no word list and can be checked automatically.

| With ー (-er, -or, -ar) | Without ー (-y, -ture) |
| --- | --- |
| エディター, パラメーター, ユーザー, サーバー, コンピューター | プロパティ, エンティティ, メモリ, ディレクトリ, ライブラリ |
| シェーダー, レンダラー, コライダー, レイヤー, コントローラー | カテゴリ, クエリ, ジオメトリ, バイナリ, リポジトリ |
| インスペクター, ヘッダー, スライダー, キャラクター, ハンドラー | セキュリティ, ユーティリティ, プライマリ |
| リスナー, マネージャー, ジェネレーター, ローダー, フォルダー | テクスチャ, キャプチャ, アーキテクチャ |
| ブラウザー, バッファー, フィルター, コンテナー, ビューアー, アダプター | |

Older pages often drop the ー from words in the first column, most often ブラウザ, バッファ and ビューア. Fix them when you edit a page.

Words that have their own established spelling keep it: ヒエラルキー, ギャラリー, ベクトル, カーソル.

## Product Names

Full product names stay in English, like every other product name: PlayCanvas Editor, PlayCanvas Engine, SuperSplat Editor. Don't write PlayCanvasエディター or PlayCanvasエンジン.

In prose, the short references "the Editor" and "the Engine" are エディター and エンジン, as in the rewritten chapters.

Account and plan names stay in English, as on the account pages: Organization, Freeプラン, Personalプラン, Organizationプラン.

## Code Comments

Translate the comments in code blocks: `//`, `/* */`, JSX `{/* */}` and HTML `<!-- -->`. Change nothing else in the code. Readers get the explanation in Japanese, and code blocks differ from English only in comments, so a checker can still compare them.

Many older pages leave comments in English. Translate them when you edit a page.

## Splats

Gaussian Splat and Gaussian Splatting stay in English as the name of the technique. Don't write ガウシアンスプラット.

A splat, splats and splat data are スプラット and スプラットデータ, as most pages already write them.

## Glossary

Use these terms consistently. For a term that isn't listed, see how the Physics, ECS, User Interface and Animation pages write it, and add it here. Long vowels follow [Long Vowels](#long-vowels), so 深度バッファー rather than 深度バッファ.

### Editor Terms

| English | Japanese | Notes |
| --- | --- | --- |
| Hierarchy panel | ヒエラルキー | The page title is ヒエラルキーパネル (Hierarchy). |
| Inspector panel | インスペクター | The page title is インスペクターパネル (Inspector). |
| Viewport | ビューポート | The page title is ビューポート (Viewport). |
| Assets panel | アセットパネル | |
| toolbar, menu, panel, dialog | ツールバー, メニュー, パネル, ダイアログ | |
| Project Dashboard | プロジェクトダッシュボード | |
| launch (run the app from the Editor) | 起動 | The **Launch** button stays in English. |
| publish, build | 公開, ビルド | The **Publish** button stays in English. |
| branch, checkpoint, merge, version control | ブランチ, チェックポイント, マージ, バージョン管理 | |
| drag and drop | ドラッグ＆ドロップ | |

### Entities and Components

| English | Japanese | Notes |
| --- | --- | --- |
| entity | エンティティ | |
| component (the concept) | コンポーネント | |
| a specific component, such as the render component | Renderコンポーネント | The English PascalCase name without spaces, then コンポーネント: Collisionコンポーネント, RigidBodyコンポーネント, ScrollViewコンポーネント. |
| script, script attribute | スクリプト, スクリプト属性 | |
| template | テンプレート | |
| scene | シーン | |
| hierarchy (the scene graph or a bone hierarchy) | 階層 | Not the panel. |
| parent, child | 親, 子 | |
| transform | トランスフォーム | Not 変換. |

### Assets and Graphics

| English | Japanese |
| --- | --- |
| asset, asset pipeline, source asset, target asset | アセット, アセットパイプライン, ソースアセット, ターゲットアセット |
| material, texture, cubemap, skybox | マテリアル, テクスチャ, キューブマップ, スカイボックス |
| mesh, mesh instance, shader | メッシュ, メッシュインスタンス, シェーダー |
| layer, camera, light | レイヤー, カメラ, ライト |
| render, rendering | レンダリング |
| batching | バッチング |
| draw call, draw order | ドローコール, 描画順 |
| post effect, post-processing | ポストエフェクト, ポストプロセス |
| tone mapping | トーンマッピング |
| lightmap | ライトマップ |
| normal (vector) | 法線 |
| depth buffer, depth test | 深度バッファー, 深度テスト |
| frame, frame rate | フレーム, フレームレート |

### Physics

| English | Japanese | Notes |
| --- | --- | --- |
| rigid body (the concept) | 剛体 | The component is RigidBodyコンポーネント. |
| collision (the event), collision detection | 衝突, 衝突判定 | |
| collision shape, collision group, collision mask | コリジョン形状, コリジョングループ, コリジョンマスク | |
| force, impulse, gravity | 力, インパルス, 重力 | |

### Animation

| English | Japanese |
| --- | --- |
| anim component (current) | Animコンポーネント |
| animation component (legacy) | Animationコンポーネント |
| animation clip, animation asset | アニメーションクリップ, アニメーションアセット |
| state graph, state, transition | ステートグラフ, ステート, 遷移 |
| Anim State Graph (the asset type) | Anim State Graph |
| blend tree, layer, mask, weight | ブレンドツリー, レイヤー, マスク, ウェイト |
| parameter, condition, trigger | パラメーター, 条件, トリガー |
| keyframe, curve, interpolation | キーフレーム, カーブ, 補間 |

### User Interface

| English | Japanese |
| --- | --- |
| user interface, UI | ユーザーインターフェース, UI |
| screen, element, image element, text element | スクリーン, エレメント, イメージエレメント, テキストエレメント |
| HTML element | HTML要素 |
| screen space, world space | スクリーン空間, ワールド空間 |
| anchor, pivot, margin | アンカー, ピボット, マージン |
| layout group, safe area | レイアウトグループ, セーフエリア |
| localization, localize | ローカライズ, ローカライズする |

### Gaussian Splats

| English | Japanese | Notes |
| --- | --- | --- |
| Gaussian Splat, Gaussian Splatting | Gaussian Splat, Gaussian Splatting | See [Splats](#splats). |
| splat, splats, splat data | スプラット, スプラット, スプラットデータ | |
| level of detail, LOD | 詳細度, LOD | |

### REST API

| English | Japanese | Notes |
| --- | --- | --- |
| Normal, Strict, Assets rate limits | 通常 (Normal), 厳格 (Strict), アセット (Assets) | In endpoint pages: [通常]のレート制限, [厳格]なレート制限, [アセット]のレート制限. |
| access token, API token | アクセストークン, APIトークン | |
| project ID, branch ID | プロジェクトID, ブランチID | No の between the noun and ID. |
| error messages | (unchanged) | They're what the API returns. |

## Checking Your Work

Before you open a pull request:

- `npm run lint` checks Markdown.
- `npm run check:i18n` checks that every English page has a Japanese page at the same path.
- `npm run build` builds both locales and reports broken links and anchors. It's slow, so run it before a PR, not after each edit.

These checks don't look for English left untranslated, terms that break this guide, or bold that renders as asterisks. Read the built page, or compare it side by side with the English.

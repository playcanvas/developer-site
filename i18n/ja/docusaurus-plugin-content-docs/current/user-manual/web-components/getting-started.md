---
title: 開始
description: "CDNからPlayCanvas Web Componentsを読み込むか、npmからインストールし、import mapを設定して、ブラウザーで最初の3Dシーンをレンダリングします。"
---

ブラウザーで3Dをレンダリングするまで、ものの1分もかかりません。インストールもビルドステップも不要です。PlayCanvas Web ComponentsをCDNから直接読み込むか、既存のプロジェクトに統合する場合はnpmパッケージをインストールしてください。

:::tip[プロジェクトを作成する]

ViteとTypeScriptを使用するプロジェクトでは、[`create-playcanvas`](/user-manual/getting-started/start-with-create-playcanvas/)を実行してWeb Components形式を選択します。

```bash
npm create playcanvas@latest my-app -- -f web-components
```

生成されたプロジェクトには、実行可能なスターターのうち1つと、対応するAIコーディングエージェント向けの[PlayCanvas Skills](/user-manual/getting-started/use-playcanvas-skills/)が含まれます。Web Componentsを手動で統合する場合は、以下のCDNまたはnpmセットアップを使用してください。

:::

## インストール {#installation}

ライブラリの読み込み方法は2通りあります。どちらにするか迷ったら、まずはCDNから始めましょう。マークアップを一切変更することなく、後からnpmへ切り替えることができます。

- **CDN（インストール不要）** — ダウンロードもツールも不要です。最も早く始められる方法で、バージョンを固定すれば本番環境でも問題なく使えます。
- **npm** — プロジェクトにすでに `package.json` や開発サーバー、バンドラーがある場合に適した選択肢です。エンジンとコンポーネントのバージョンを他の依存関係と一緒に管理でき、すべて自前のインフラから配信されます。

バンドラーでページをビルドする場合（npmタブを参照）を除き、HTMLファイルには[インポートマップ](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap)が必要になります。これは、Web ComponentsがPlayCanvas Engine（外部依存関係）を見つけられるようにするためです。インポートマップには `@playcanvas/web-components` 自体も記載しています。タグを使うだけならこのエントリは不要ですが、これがあると、後で自分で書くJavaScriptからライブラリのAPI（[プログラムによるアクセス](programmatic-access.md)で紹介します）をインポートできるようになります。

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs defaultValue="cdn">
<TabItem value="cdn" label="CDN（インストール不要）">

エンジンとコンポーネントの両方を、jsDelivrなどのCDNから読み込みます。`pwc.min.mjs`（`pwc.mjs` の3分の1以下のサイズのミニファイ版ビルド）を使用します。

```html
<script type="importmap">
    {
        "imports": {
            "playcanvas": "https://cdn.jsdelivr.net/npm/playcanvas@latest/build/playcanvas.mjs",
            "@playcanvas/web-components": "https://cdn.jsdelivr.net/npm/@playcanvas/web-components@latest/dist/pwc.min.mjs"
        }
    }
</script>
```

その後、Web Componentsを次のようにインポートできます。

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@playcanvas/web-components@latest/dist/pwc.min.mjs"></script>
```

:::note[バージョニング]

上記のスニペットでは利便性のために `@latest` を使用しています。本番環境では確定的なビルドのために特定のバージョンに固定することを推奨します（例: `playcanvas@2.x.y`、`@playcanvas/web-components@x.y.z`）。組み合わせて動作するバージョンを選んでください。`@playcanvas/web-components` の各リリースは対応するエンジンのバージョン範囲を持ち、`package.json` の `playcanvas` のピア依存関係として宣言しています。

ライブラリのURLはインポートマップと `<script>` タグの2か所に現れるため、両方を同じバージョンに固定してください。2つのURLが異なると、ブラウザーはそれらを別々のモジュールとして扱います。自分のコードがインポートマップ経由でライブラリをインポートした時点で2つ目のコピーが読み込まれ、1つ目のコピーがすでに定義したタグを登録しようとして失敗します。

最新の安定版はリリースノートを参照してください: [PlayCanvas Engine リリース](https://github.com/playcanvas/engine/releases) と [Web Components リリース](https://github.com/playcanvas/web-components/releases)。

:::

</TabItem>
<TabItem value="npm" label="npm">

[Node.js](https://nodejs.org/) 18以降がインストールされていることを確認してください。PlayCanvas Web Componentsは、[npm](https://www.npmjs.com/package/@playcanvas/web-components)でパッケージとして利用できます。次のようにインストールできます（PlayCanvas Engineも同様に）：

```bash
npm install playcanvas @playcanvas/web-components
```

その後の読み込み方法は、バンドラーでページをビルドするかどうかによって異なります。

**バンドラーを使う場合**（Vite、webpack、Rollupなど）は、JavaScriptのエントリポイントからパッケージを一度インポートします。`playcanvas` はバンドラーが解決するため、インポートマップも追加の `<script>` タグも不要です。

```js title="main.js"
import '@playcanvas/web-components';
```

このパッケージはESモジュールのみで、CommonJSビルドはありません。テストなどブラウザー外のNode.jsコードでは、`import`で読み込むか、Node.js 22.12以降であれば`require()`で読み込めます（このバージョンから`require()`でESモジュールを読み込めます）。デフォルトのJestのように、モジュールをCommonJSとして読み込むテストランナーは、そのままではこのパッケージを読み込めません。

**バンドラーを使わない場合**、つまりファイルをそのまま配信する場合は、インポートマップをインストール済みのパッケージに向け、同じパスからライブラリを読み込みます。

```html
<script type="importmap">
    {
        "imports": {
            "playcanvas": "/node_modules/playcanvas/build/playcanvas.mjs",
            "@playcanvas/web-components": "/node_modules/@playcanvas/web-components/dist/pwc.mjs"
        }
    }
</script>
<script type="module" src="/node_modules/@playcanvas/web-components/dist/pwc.mjs"></script>
```

これらのパスは、サイトがプロジェクトルートから配信されていて `/node_modules/...` が解決できることを前提としています。

</TabItem>
</Tabs>

## 最初のページ {#your-first-page}

ライトが当たった球体（3Dにおける「hello, world」）をレンダリングする完全なページを次に示します。CDNセットアップを使用しているため、何もインストールする必要はありません。

```html title="index.html" {29-41}
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>My PlayCanvas Web Components App</title>
        <script type="importmap">
            {
                "imports": {
                    "playcanvas": "https://cdn.jsdelivr.net/npm/playcanvas@latest/build/playcanvas.mjs",
                    "@playcanvas/web-components": "https://cdn.jsdelivr.net/npm/@playcanvas/web-components@latest/dist/pwc.min.mjs"
                }
            }
        </script>
        <script type="module" src="https://cdn.jsdelivr.net/npm/@playcanvas/web-components@latest/dist/pwc.min.mjs"></script>
        <style>
            body {
                margin: 0;
                overflow: hidden;
            }
            pc-app {
                width: 100%;
                height: 100vh;  /* 動的ビューポート単位に未対応のブラウザー向けフォールバック */
                height: 100dvh;
            }
        </style>
    </head>
    <body>
        <pc-app>
            <pc-scene>
                <pc-entity name="camera" position="0 0 3">
                    <pc-camera></pc-camera>
                </pc-entity>
                <pc-entity name="light" rotation="45 45 0">
                    <pc-light></pc-light>
                </pc-entity>
                <pc-entity name="ball">
                    <pc-render type="sphere"></pc-render>
                </pc-entity>
            </pc-scene>
        </pc-app>
    </body>
</html>
```

`<style>`ブロックの中で1つ触れておきたいルールがあります。`<pc-app>`は`<video>`要素と同じようにサイズが決まる、ページのCSSが制御するブロックレベルのボックスで、デフォルトではわずか300×150ピクセルです。上記の`pc-app`ルールはこれをビューポート全体に引き伸ばしています。通常のページレイアウトにシーンを埋め込みたい場合は、好きなサイズを指定してください。詳細は[サイズ指定](tags/pc-app.md#sizing)を参照してください。

これを `index.html` として保存し、ブラウザーで開いてください。すべてCDNから読み込まれるため、Webサーバーなしでファイルをディスクから直接開けます。下のライブプレビューと同じ、ライトが当たった球体が表示されるはずです。プレビューは同じシーンを実行していて、マークアップを編集すると再実行されます。

```html live-example
<pc-app>
    <pc-scene>
        <pc-entity name="camera" position="0 0 3">
            <pc-camera></pc-camera>
        </pc-entity>
        <pc-entity name="light" rotation="45 45 0">
            <pc-light></pc-light>
        </pc-entity>
        <pc-entity name="ball">
            <pc-render type="sphere"></pc-render>
        </pc-entity>
    </pc-scene>
</pc-app>
```

:::note

npmからインストールした場合は、インポートマップと `<script>` タグを上のnpmタブにある `/node_modules/...` のものに置き換えてください。バンドラーを使う場合は両方を削除し、エントリスクリプトからパッケージをインポートします。

:::

## エディターサポート {#editor-support}

このパッケージは[Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)を同梱しており、エディターはこれを使ってHTMLの記述時にタグと属性の補完、有効な属性値、ホバードキュメントを提供します。エディターはこれらのファイルを `node_modules` から読み込むため、ページがCDNからライブラリを読み込む場合でも、npmパッケージをインストールしておいてください。

**VS Code** — ワークスペースの `.vscode/settings.json` に以下を追加します。

```json
{
  "html.customData": [
    "./node_modules/@playcanvas/web-components/dist/vscode.html-custom-data.json"
  ]
}
```

**JetBrains IDE**（WebStorm、IntelliJ IDEA）— 設定は不要です。IDEが同梱の `web-types.json` を自動的に検出します。

**その他のツール** — マニフェスト本体は `@playcanvas/web-components/dist/custom-elements.json` にあり、パッケージの `customElements` フィールドで宣言されています。`lit-analyzer` やStorybookなどのツールはこれを通じてマニフェストを見つけます。

## 次のステップ {#next-steps}

- [シーンを構築する](building-a-scene.md)に進んで、要素を1つずつ積み上げながらシーンを作りましょう。さらにマテリアル、影、地面まで作り込みます。
- [タグリファレンス](tags/index.md)にざっと目を通して、宣言できるすべての要素を確認しましょう。
- [サンプル](https://playcanvas.github.io/web-components/examples/)を眺めて、コンポーネントで何ができるかを見てみましょう。

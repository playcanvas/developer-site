---
title: <pc-wasm>
description: "pc-wasm要素のリファレンス: glue・wasm・fallbackのパスから、Ammo、Basis、DracoDecoderModuleなどのWebAssemblyモジュールを読み込みます。"
---

`<pc-wasm>`タグは、エンジンが必要とするWebAssemblyモジュール — 物理用の`Ammo`、圧縮アセット用の`Basis`や`DracoDecoderModule` — を設定します。`Ammo`はアプリケーションの起動前に読み込まれ、2つのデコーダーはエンジン自身のワーカー上でバックグラウンドで読み込まれます。

:::note[使用法]

* [`<pc-app>`](../pc-app)の直接の子である必要があります。

:::

## 属性 {#attributes}

<div className="attribute-table">

| 属性 | タイプ | デフォルト | 説明 |
| --- | --- | --- | --- |
| `fallback` | String | - | WebAssemblyがサポートされていない場合のフォールバック（asm.js）コードへのパス。`DracoDecoderModule`はワーカーがWebAssemblyを必要とするため、これを使用しません |
| `glue` | String | - | モジュール用のJavaScriptグルーコードへのパス |
| `name` | String | - | スクリプトで参照するために使用されるモジュール名 |
| `wasm` | String | - | WebAssembly (.wasm) ファイルへのパス |

</div>

`name`は大文字と小文字が区別されます — エンジンは正確な名前でモジュールを検索します。エンジンが使用するモジュールは`Ammo`（物理）、`Basis`（テクスチャトランスコード）、`DracoDecoderModule`（メッシュ展開）です。大文字と小文字の誤りは、要素が報告できない唯一の読み込み失敗です。`name="ammo"`とすると、glueスクリプトの読み込み時にエンジンが`TypeError`をスローし、`error`イベントは発生せず、要素もその`<pc-app>`も決してready状態になりません。

:::note[属性が読み取られるタイミング]

属性は、モジュールの読み込みが始まるとき（要素が最初にドキュメントに接続されたとき、または包含する`<pc-app>`が先に起動してこの要素を収集した場合はそれより早いタイミング）に一度だけ読み取られます。その後に変更しても効果はありません。プログラムによる要素の作成は期待どおりに動作します。要素をドキュメントに追加する前に属性を設定してください。

:::

## 準備完了 {#readiness}

この要素は非同期に初期化されます。標準の`ready`イベントを発生させ、`whenReady('pc-wasm')`で待機できます（[プログラムによるアクセス](../programmatic-access.md)を参照）。ready状態になるタイミングはモジュールによって異なります:

* **`Basis`と`DracoDecoderModule`の場合**、エンジン自身のワーカーがバックグラウンドで読み込みます。要素はワーカーにURLを渡してすぐにready状態になるため、アプリケーションはダウンロードを待たずに起動し、ダウンロードはアプリの他のアセットと並行して進みます。エンジンはこれらのワーカーをページごとに一度だけセットアップするため、最初のセットアップが優先されます。同じデコーダーに対する2つ目の`<pc-wasm>`や、後から自分のコードで行うセットアップ呼び出しは効果がありません。
* **`Ammo`などその他のモジュール**はメインスレッドで読み込まれ、要素はモジュールの読み込みが完了するか失敗した時点でready状態になります。ready状態は読み込みが決着したことを意味し、成功したことを意味するわけではありません。失敗したモジュールは[`error`](#events)も発生させます。ただし、要素を直接待機する必要はほとんどありません。`<pc-app>`は、グラフィックスデバイスを作成する前に、子要素であるそうした`<pc-wasm>`すべての読み込みが決着するのを待機するため、アプリが準備完了した時点で、各モジュールは読み込みを完了しているか、失敗を報告しているからです。それより深くネストされた`<pc-wasm>`も読み込まれますが、アプリはそれを待ちません。

準備完了状態は意図的に固定されています。WebAssemblyモジュールは決してアンロードされないエンジングローバルな状態を構成するため、要素を削除してもpending状態には戻らず、再挿入してもモジュールが再読み込みされることはありません。

`name`のない`<pc-wasm>`は警告をログに出力し、決してready状態になりません — ただし、包含する`<pc-app>`の起動は妨げません。

`Ammo`は後から追加するのではなく、マークアップで宣言してください。エンジンが物理モジュールを探すのはアプリケーションの起動時の一度だけなので、それなしで起動したアプリは物理なしで動作します。

## イベント {#events}

このイベントは、[`addEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)を使用するか、このインターフェースの`oneventname`プロパティにイベントリスナーを割り当てることでリッスンできます。

| イベント | 説明 |
| --- | --- |
| `error` | モジュールの読み込みが失敗したとき（URLの誤りやサーバーの拒否など）に発生する[`ErrorEvent`](https://developer.mozilla.org/en-US/docs/Web/API/ErrorEvent)で、エンジンのエラーが`message`に入ります。要素ごとに一度だけ発生し、要素はそれでもready状態になります。`Basis`と`DracoDecoderModule`では発生しません。読み込みに失敗したDracoデコーダーは、代わりにそれを必要とするモデルを失敗させ、それらの[`<pc-asset>`](../pc-asset#events)が`error`を発生させます。 |

このイベントはバブリングしないため、要素自身でリッスンするか、`<pc-app>`でキャプチャフェーズのリスナーを使用してください。

メインスレッドのモジュールの読み込みに失敗しても、アプリケーションは止まりません。要素はコンソールに`pc-wasm failed to load module '<name>' - <error>`を出力し、包含する`<pc-app>`はそのモジュールなしで起動します。`Ammo`が失敗した場合、アプリは物理なしで動作します。読み込みが失敗した時点でそのモジュールを待機していた`<pc-wasm>`は、すべて`error`を発火します。失敗の後に追加された`<pc-wasm>`（たとえば2つ目の`<pc-app>`の中のもの）は、自身のURLからモジュールをもう一度読み込みます。

## 例 {#example}

`Ammo` 物理モジュールの読み込みです。ボックスが落下するのはモジュールが宣言されているからです — アプリはモジュールを待ってから起動するため、シーン開始時には物理が使用可能になっています。`<pc-wasm>` タグを削除して再実行してみましょう:

```html live-example
<pc-app>
    <!-- ammo.jsのWebAssemblyモジュールをロード -->
    <pc-wasm name="Ammo" glue="https://developer.playcanvas.com/assets/modules/ammo/ammo.wasm.js" wasm="https://developer.playcanvas.com/assets/modules/ammo/ammo.wasm.wasm" fallback="https://developer.playcanvas.com/assets/modules/ammo/ammo.js"></pc-wasm>
    <pc-scene>
        <pc-entity name="camera" position="0 2 6">
            <pc-camera clear-color="#1d1f2b"></pc-camera>
        </pc-entity>
        <pc-entity name="light" rotation="45 30 0">
            <pc-light cast-shadows normal-offset-bias="0.05" shadow-bias="0.2"></pc-light>
        </pc-entity>
        <pc-entity name="crate" position="0 4 0" rotation="25 15 35">
            <pc-render type="box"></pc-render>
            <pc-collision></pc-collision>
            <pc-rigid-body type="dynamic"></pc-rigid-body>
        </pc-entity>
        <pc-entity name="ground" position="0 -0.5 0" scale="10 1 10">
            <pc-render type="box"></pc-render>
            <pc-collision half-extents="5 0.5 5"></pc-collision>
            <pc-rigid-body type="static"></pc-rigid-body>
        </pc-entity>
    </pc-scene>
</pc-app>
```

## JavaScriptインターフェース {#javascript-interface}

[WasmElement API](https://api.playcanvas.com/web-components/classes/WasmElement.html)を使用して、`<pc-wasm>`要素をプログラムで作成および操作できます。

この要素はエンジンオブジェクトを公開しません。読み込みに成功したメインスレッドのモジュールは、`name`の下でエンジンの`WasmModule`を通じてインスタンス化されます。2つのデコーダーは代わりにエンジン自身の初期化関数である`basisInitialize`と`dracoInitialize`を通り、メインスレッドでインスタンス化されることはありません。そのため、独自のデコーダーセットアップ（ワーカーを増やすなど）を行いたいアプリケーションは、そのデコーダー用の`<pc-wasm>`を宣言するのではなく、その初期化関数を自分で呼び出してください。Ammoのglueスクリプトはグローバルの`Ammo`を定義するため、スクリプトから直接利用できます。その他のモジュールには`WasmModule.getInstance(name, callback, errorCallback)`でアクセスしてください。どちらも読み込みが成功していることが前提ですが、ready状態からはそれがわかりません。読み込みに失敗しても要素はready状態になりますが、`Ammo`は未定義のままで、`getInstance`は`callback`を呼び出しません。読み込みが失敗した時点で待機していたリクエストは、`errorCallback`を渡していればそれが呼び出され、失敗の後に行ったリクエストはモジュールをもう一度読み込みます。モジュールを必要とするコードは、この結果に対処する必要があります。要素の[`error`](#events)イベントをリッスンし、モジュールなしで処理を続けてください。`Ammo`が失敗した場合は、物理なしで動作させます。

## 関連項目 {#see-also}

* [`<pc-rigid-body>`](../pc-rigid-body) — Ammoをロードする最も一般的な理由である物理
* [`<pc-collision>`](../pc-collision) — 物理用の衝突形状
* [`<pc-app>`](../pc-app) — Ammoなどのメインスレッドのモジュールを待ってから起動します

サンプル: [Basic Physics](https://playcanvas.github.io/web-components/examples/#basic-physics.html)、[Vehicle Physics](https://playcanvas.github.io/web-components/examples/#vehicle-physics.html)、[Video Texture](https://playcanvas.github.io/web-components/examples/#video-texture.html)

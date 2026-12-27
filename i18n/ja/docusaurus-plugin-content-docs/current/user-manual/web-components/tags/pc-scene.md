---
title: <pc-scene>
description: "pc-scene要素のリファレンス: pc-app内のシーンコンテナーで、保持するエンティティに適用されるフォグ、露出、重力の設定を持ちます。"
---

`<pc-scene>`タグは、アプリケーションが描画するシーンを定義します。エンティティ階層のルートであり、その中のすべてに適用されるフォグ、露出、Gaussian splat、ライティング、重力の設定を持ちます。

:::note[使用法]

* [`<pc-app>`](../pc-app)の直接の子要素である必要があります。

:::

## 属性 {#attributes}

<div className="attribute-table">

| 属性 | タイプ | デフォルト | 説明 |
| --- | --- | --- | --- |
| `ambient-light` | Color | `"0 0 0"` | あらゆる方向からすべての表面に届く光の色。スペース区切りのRGB値、16進数コード、または[名前付きカラー](https://github.com/playcanvas/web-components/blob/main/src/colors.ts)で指定します。`<pc-sky lighting>`がシーンを照らしていない間だけ使用されます。[環境光](#ambient-light)を参照 |
| `ambient-luminance` | Number | `"0"` | ルクス単位での環境光の照度。`physical-units`が設定されている間、`ambient-light`をスケールします |
| `exposure` | Number | `"1"` | レンダリングされる画像全体の明るさの倍率。`physical-units`が設定されている間は無視され、代わりに各カメラの`aperture`、`shutter`、`sensitivity`が露出を決めます |
| `fog` | Enum | `"none"` | フォグの種類：`"none"` \| `"linear"` \| `"exp"` \| `"exp2"` |
| `fog-color` | Color | `"0 0 0"` | スペース区切りのRGB値、16進数コード、または[名前付きカラー](https://github.com/playcanvas/web-components/blob/main/src/colors.ts)としてのフォグの色 |
| `fog-density` | Number | `"0"` | 指数フォグタイプの場合のフォグの密度 |
| `fog-end` | Number | `"1000"` | 線形フォグの終了距離 |
| `fog-start` | Number | `"1"` | 線形フォグの開始距離 |
| `gsplat-dither` | Enum | `"bluenoise"` | 確率的なGaussian splatのカバレッジをディザリングするノイズパターン：`"bayer2"` \| `"bayer4"` \| `"bayer8"` \| `"bayer16"` \| `"bluenoise"` \| `"ignnoise"`。`gsplat-stochastic`が設定されていない場合は無視されます。テンポラルアンチエイリアシングの下では`"bluenoise"`が最もきれいに見えます |
| `gsplat-splat-budget` | Number | `"1000000"` | シーン内のすべてのGaussian splatを合わせて描画するスプラット数。ストリーミングされるスプラットアセット間で配分され、`gsplat-splat-budget-mode`の指定に従って使われます。0以下の値は予算なしを意味します。[レベルオブディテール](../pc-gsplat#level-of-detail)を参照 |
| `gsplat-splat-budget-mode` | Enum | `"target"` | ストリーミングされるGaussian splatでスプラット予算をどう使うか：`"target"` \| `"limit"`。`"target"`はカメラの位置にかかわらず、予算を使い切るまでディテールを上げます。`"limit"`は各[`<pc-gsplat>`](../pc-gsplat)のLOD距離にディテールを決めさせ、予算内に収めるためにだけディテールを下げます。[レベルオブディテール](../pc-gsplat#level-of-detail)を参照 |
| `gsplat-stochastic` | Boolean | `"false"` | WebGPUでGaussian splatを確率的アルファで描画するかどうか。ソートしてアルファブレンドする代わりに、ソートせず、ディザリングしたカバレッジと深度書き込みで描画します。毎フレームのソートを省ける代わりにノイズが生じ、それはテンポラルアンチエイリアシングで滑らかになります。デプスバッファーを使うため、[`<pc-app>`](../pc-app)の`depth-buffer`は有効のままにしてください。WebGLでは無視されます |
| `gsplat-use-fog` | Boolean | `"true"` | シーンのフォグをGaussian splatに適用するかどうか |
| `gsplat-use-tonemap` | Boolean | `"true"` | カメラのトーンマッピングとシーンの`exposure`をGaussian splatに適用するかどうか。`"false"`にすると、スプラットは保存されている色のままレンダリングされます。これはすでに表示用に仕上がっているキャプチャに適しています。フォグは引き続き適用されます |
| `gravity` | Vector3 | `"0 -9.81 0"` | 「X Y Z」値としてリジッドボディに適用される重力 |
| `lighting-cookies-enabled` | Boolean | `"false"` | エンジンのデフォルトであるクラスターライティングが、`cookie-asset`を持つ[`<pc-light>`](../pc-light)要素のクッキーを描画するかどうか。[クッキー](../pc-light#cookies)を参照 |
| `lighting-max-lights` | Number | `"255"` | クラスターライティングが1フレームで使用するライトの最大数。エンジンはこの値を1からデバイスがサポートする最大値（最大65535）までの範囲に収め、上限を超えたライトはそのフレームから除外されます。255を超える値はライトグリッドのメモリを2倍にします |
| `physical-units` | Boolean | `"false"` | シーンを物理単位で照らし、露出を決めるかどうか。ライトは`intensity`の代わりに`luminance`で、スカイは`luminance`で、各カメラは`exposure`の代わりに`aperture`、`shutter`、`sensitivity`で決まります。[物理単位](#physical-units)を参照 |

</div>

シーンはこれらの設定を、どのスクリプトの`initialize()`よりも前に適用します。アプリケーションの起動時も、実行中のアプリケーションに`<pc-scene>`を挿入したときも同様なので、スクリプトは最初から要素の値を参照できます。アプリケーションとその物理を遅くしたり一時停止したりするタイムスケールは、[`<pc-app>`](../pc-app)の属性です。

## 環境光 {#ambient-light}

どのライトも届かない面は、何かが補わない限り黒くレンダリングされます。`lighting`を持つ[`<pc-sky>`](../pc-sky)は、その画像でこれを補います。スカイがない場合は、`ambient-light`があらゆる方向から均一な色を加えます:

```html
<pc-scene ambient-light="0.3 0.35 0.5">
```

`<pc-sky lighting>`は環境光に取って代わります。スカイがシーンを照らしている間、エンジンは環境光の項をスカイの画像から取り、`ambient-light`を無視します。`enabled="false"`でスカイを隠しても、画像は引き続きシーンを照らすため、これは変わりません。`lighting`のない`<pc-sky>`なら、環境光はそのまま使用されます。

## 物理単位 {#physical-units}

デフォルトでは、明るさは相対的です。ライトの`intensity`とスカイの`intensity`は互いに対する倍率で、その結果を`exposure`がスケールします。`physical-units`を設定すると、すべての値が現実世界の量になるため、光の強さを測定値や照明器具のデータシートから取れます。

| 要素 | 属性 | 単位 |
| --- | --- | --- |
| [`<pc-light>`](../pc-light) | `luminance` | `omni`と`spot`ライトではルーメン、`directional`ライトではルクス（ライトが落とす照度）。`intensity`の代わりに使用されます |
| [`<pc-sky>`](../pc-sky) | `luminance` | カンデラ毎平方メートル。スカイボックスと、それがシーンに与えるライティングの両方で、`intensity`の代わりに使用されます |
| [`<pc-camera>`](../pc-camera) | `aperture`、`shutter`、`sensitivity` | F値、秒、ISO。これらが合わさって、`exposure`の代わりにカメラの露出を決めます |
| `<pc-scene>` | `ambient-luminance` | ルクス。`ambient-light`をスケールします |

`physical-units`が設定されるまで、これらはどれも効果がありません。ライトの`luminance`と`ambient-luminance`のデフォルトは0なので、これらを設定せずに物理単位に切り替えると、ライトと環境光は消えます。スカイの`luminance`のデフォルトは、晴れた日中の空とほぼ同じ20000です。エンジン自身の物理単位のサンプルと同じ値を使った、昼光のシーンです:

```html
<pc-scene physical-units>
    <pc-sky asset="sky" luminance="6000" lighting></pc-sky>
    <pc-entity name="camera" position="0 2 8">
        <!-- f/16、1/1000秒、ISO 1000。いずれもデフォルト値です -->
        <pc-camera aperture="16" shutter="0.001" sensitivity="1000"></pc-camera>
    </pc-entity>
    <pc-entity name="sun" rotation="45 30 0">
        <pc-light luminance="100000"></pc-light>
    </pc-entity>
</pc-scene>
```

露出は実際のカメラと同じように働きます。絞りを小さくする（F値を大きくする）、シャッターを速くする、感度を下げる、のいずれでも、取り込む光が少なくなります。

## イベント {#events}

`<pc-scene>`はすべてのエンティティ要素の祖先なので、エンティティでディスパッチされた[ポインターイベント](../pc-entity#events)はここを通ってバブリングします。ここに置いたリスナーは、シーン全体に対する委譲リスナーになります。ヒットしたエンティティは`event.target`で調べます:

```javascript
document.querySelector('pc-scene').addEventListener('click', (event) => {
    console.log(`Clicked ${event.target.getAttribute('name')}`);
});
```

ここに置いたリスナーは[イベントがディスパッチされるタイミング](../pc-entity#when-events-are-dispatched)の判定に含まれるため、エンティティ自体にリスナーを置く必要はありません。押下と解放が異なる2つのトップレベルのエンティティ上で起きたクリックは、両者の最も近い共通の祖先である`<pc-scene>`自体がターゲットになります。シーンは、ポインターがそのエンティティ全体の上に移動したときと離れたときに、自分用の`pointerenter`と`pointerleave`も受け取ります。そのため、たとえばシーン内の何かがポインターの下にある間はカーソルを変える、といった処理を1組のリスナーで実現できます。

## 例 {#example}

リニアフォグの中へ消えていくボックスです。`fog-color` を変えたり (カメラの `clear-color` と揃えると定番の深度ヘイズ表現になります)、`fog` を `"exp"` にして `fog-density` を `0.15` にしたりしてみましょう:

```html live-example
<pc-app>
    <pc-scene fog="linear" fog-color="#4a5568" fog-start="2" fog-end="10">
        <pc-entity name="camera" position="0 1.5 4" rotation="-10 0 0">
            <pc-camera clear-color="#4a5568"></pc-camera>
        </pc-entity>
        <pc-entity name="light" rotation="45 30 0">
            <pc-light></pc-light>
        </pc-entity>
        <pc-entity name="box-1" position="-1 0.5 0">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-2" position="0 0.5 -3">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-3" position="1 0.5 -6">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-4" position="2 0.5 -9">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="ground" position="0 -0.5 -4" scale="10 1 20">
            <pc-render type="box"></pc-render>
        </pc-entity>
    </pc-scene>
</pc-app>
```

## JavaScriptインターフェース {#javascript-interface}

[SceneElement API](https://api.playcanvas.com/web-components/classes/SceneElement.html)を使用して、`<pc-scene>`要素をプログラムで作成および操作できます。

`scene`プロパティは、フォグ、露出、スカイを設定するエンジンの[Scene](https://api.playcanvas.com/engine/classes/Scene.html)です。含まれているアプリケーションが作成されるまでは`null`なので、ページのコードから読み取る前に要素の準備完了を待ってください。

## 関連項目 {#see-also}

* [`<pc-app>`](../pc-app) — シーンを保持するアプリケーションと、そのタイムスケール
* [`<pc-sky>`](../pc-sky) — シーンのスカイボックスと画像ベースのライティング
* [`<pc-camera>`](../pc-camera) — シーンの露出のあとに適用されるトーンマッピング
* [`<pc-rigid-body>`](../pc-rigid-body) — 重力が働くボディ

サンプル: [Basic Shapes](https://playcanvas.github.io/web-components/examples/#basic-shapes.html)、[Spinning Cube](https://playcanvas.github.io/web-components/examples/#spinning-cube.html)

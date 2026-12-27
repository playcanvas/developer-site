---
title: <pc-camera>
description: "pc-camera要素のリファレンス: エンジンのカメラComponentに対応する、投影、視野角、クリッピングプレーン、クリアオプション、トーンマッピングです。"
---

`<pc-camera>`タグはエンティティにカメラを追加します。シーンを描画する視点で、エンティティの負のZ軸方向を向きます。

:::note[使用法]

* [`<pc-entity>`](../pc-entity)、[`<pc-model>`](../pc-model)、または[`<pc-node>`](../pc-node)の直接の子要素である必要があります。

:::

## 属性 {#attributes}

<div className="attribute-table">

| 属性 | タイプ | デフォルト | 説明 |
| --- | --- | --- | --- |
| `aperture` | Number | `"16"` | F値で表す絞り。[`<pc-scene>`](../pc-scene)に`physical-units`が設定されている間、`shutter`、`sensitivity`とともにカメラの露出を決めます。[物理単位](../pc-scene#physical-units)を参照 |
| `aspect-ratio` | Number | `"1.7777777777777777"` | ビューの幅を高さで割った値（デフォルトは16:9）。`aspect-ratio-mode`が`"manual"`の間だけ使用されます |
| `aspect-ratio-mode` | Enum | `"auto"` | アスペクト比をどこから取るか: `"auto"` \| `"manual"`。`"auto"`はカメラの描画先から毎フレーム取得します。`"manual"`は`aspect-ratio`を使用するため、キャンバスの形が変わっても投影は固定されたままです |
| `clear-color` | Color | `"0.75 0.75 0.75 1"` | スペース区切りのRGBA値、16進数コード、または[名前付きカラー](https://github.com/playcanvas/web-components/blob/main/src/colors.ts)としての背景色 |
| `clear-color-buffer` | Boolean | `"true"` | カメラがカラーバッファーをクリアするかどうかを制御します |
| `clear-depth` | Number | `"1"` | デプスバッファーをクリアする際の深度値 |
| `clear-depth-buffer` | Boolean | `"true"` | カメラがデプスバッファーをクリアするかどうかを制御します |
| `clear-stencil-buffer` | Boolean | `"true"` | カメラがステンシルバッファーをクリアするかどうかを制御します |
| `clip-intersection` | Boolean | `"false"` | `clipping-planes`が、いずれかの平面の裏側にあるものではなく、すべての平面の裏側にあるものだけをクリップするかどうか。その場合、2つの平面はくさび形を、3つの平面は角を切り取ります |
| `clipping-planes` | Planes | - | カメラがレンダリングするすべてのものの一部を、断面図のように切り取るワールド空間の平面。`"0 -1 0 3"`は高さ3から下を向く平面で、それより上にあるものをすべて隠します。平面の裏側、つまり法線が指す向きと反対側にあるものはレンダリングされません。影は切り取られずに落ち、スクリーン空間の要素はクリップされません。使用される平面は8つまでです。1つのオブジェクトだけを切り開き、シーンの残りをそのままにするには、その[`<pc-render>`](../pc-render)の`clipping-planes`を使用します |
| `cull-faces` | Boolean | `"true"` | カメラが面をカリングするかどうかを制御します |
| `enabled` | Boolean | `"true"` | コンポーネントの有効状態 |
| `far-clip` | Number | `"1000"` | ファーカリングプレーンの距離 |
| `flip-faces` | Boolean | `"false"` | カメラが面を反転するかどうかを制御します |
| `fov` | Number | `"45"` | 視野角（度数） |
| `frustum-culling` | Boolean | `"true"` | カメラがフラスタムカリングを使用するかどうかを制御します |
| `gamma` | Enum | `"srgb"` | カラースペース: `"linear"` \| `"srgb"` |
| `horizontal-fov` | Boolean | `"false"` | 垂直視野角の代わりに水平視野角を使用するかどうか |
| `near-clip` | Number | `"0.1"` | ニアクリッピングプレーンの距離 |
| `ortho-height` | Number | `"10"` | 正射影のビューの高さの半分。ビューは縦にこの値の2倍の範囲を映します。`projection`が`"orthographic"`のときにのみ使用されます |
| `priority` | Number | `"0"` | カメラのレンダリング優先度 |
| `projection` | Enum | `"perspective"` | カメラの投影方式: `"perspective"` \| `"orthographic"`。正射影のサイズは`ortho-height`で指定します |
| `projection-offset` | Vector2 | `"0 0"` | シフトレンズのように、投影ウィンドウを視線方向からずらします。"X Y"値で、単位は視錐台の半分です。`"0 1"`はウィンドウを視錐台の高さの半分だけ上に移動します。カメラを水平に保ったままウィンドウをずらすと、背の高い被写体を垂直線が平行なままフレームに収められます。両方の投影方式に適用され、XRでは無視されます |
| `rect` | Vector4 | `"0 0 1 1"` | "X Y Width Height"値としてのビューポート矩形 |
| `reverse-z` | Boolean | `"false"` | WebGPUでカメラが反転した深度バッファー（reverse-z）でレンダリングするかどうか。遠くまで見渡すビューでも深度の精度が保たれ、遠くのサーフェスのZファイティングを防ぎます。WebGL 2とXRセッションでは使われません。[`<pc-app>`](../pc-app)の`stencil-buffer`がオンの間（デフォルトはオン）、一部のプラットフォームではキャンバスの深度バッファーが24ビットになり、効果はほとんどありません。深度バッファーを共有するカメラは同じ設定にする必要があり、深度を読み書きするカスタムシェーダーは`REVERSE_Z`定義に対応する必要があります。`clear-depth`の意味は変わりません |
| `scene-color-map` | Boolean | `"false"` | 透明なオブジェクトを描画する前のシーンの色のコピーをカメラがレンダリングし、透過を持つglTFマテリアルなどの屈折するマテリアルがサンプリングできるようにするかどうか。毎フレーム画面全体をコピーするコストがかかるため、デフォルトではオフです。`cameraFrame`スクリプトを通して描画されるカメラは、代わりにそのスクリプトの`rendering.sceneColorMap`からこの設定を受け取るため、この属性は効果がありません |
| `scissor-rect` | Vector4 | `"0 0 1 1"` | "X Y Width Height"値としてのシザー矩形 |
| `sensitivity` | Number | `"1000"` | ISOで表す感度。[`<pc-scene>`](../pc-scene)に`physical-units`が設定されている間、`aperture`、`shutter`とともにカメラの露出を決めます |
| `shutter` | Number | `"0.001"` | 秒単位のシャッター速度（`"0.001"`は1/1000秒）。[`<pc-scene>`](../pc-scene)に`physical-units`が設定されている間、`aperture`、`sensitivity`とともにカメラの露出を決めます |
| `tonemap` | Enum | `"linear"` | トーンマッピング: `"none"` \| `"aces"` \| `"aces2"` \| `"agx"` \| `"agx-punchy"` \| `"filmic"` \| `"hejl"` \| `"linear"` \| `"neutral"`。`agx`はカラーグレーディングに適したニュートラルでフラットな見た目になり、`agx-punchy`はそのコントラストと彩度を高めます |

</div>

## 例 {#example}

遠くへ連なるボックスの列です。`fov` を変えたり、`projection="orthographic"` (サイズは `ortho-height` で指定) に切り替えて遠近感が消える様子を確認したりしてみましょう:

```html live-example
<pc-app>
    <pc-scene>
        <pc-entity name="camera" position="0 1.5 4" rotation="-15 0 0">
            <pc-camera clear-color="#4a5568" fov="60"></pc-camera>
        </pc-entity>
        <pc-entity name="light" rotation="45 30 0">
            <pc-light></pc-light>
        </pc-entity>
        <pc-entity name="box-near" position="-1.5 0.5 0">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-mid" position="0 0.5 -2">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-far" position="1.5 0.5 -4">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="ground" position="0 -0.5 -2" scale="12 1 16">
            <pc-render type="box"></pc-render>
        </pc-entity>
    </pc-scene>
</pc-app>
```

## JavaScriptインターフェース {#javascript-interface}

[CameraComponentElement API](https://api.playcanvas.com/web-components/classes/CameraComponentElement.html)を使用して、`<pc-camera>`要素をプログラムで作成および操作できます。

`component`プロパティは、この要素が追加するエンジンの[CameraComponent](https://api.playcanvas.com/engine/classes/CameraComponent.html)です。要素の準備が完了するまでは`null`で、属性が公開していないものはすべてここから利用できます。

この要素にはWebXR用の小さなAPIもあります。`startXr(type, space)`と`endXr()`はセッションを開始・終了し、`arAvailable`と`vrAvailable`はこのデバイスが各モードに入れるかどうかを報告します。[カメラ要素のAPI](../xr.md#the-camera-element-api)を参照してください。

## 関連項目 {#see-also}

* [`<pc-scene>`](../pc-scene) — カメラのトーンマッピングと組み合わせて働く露出とフォグ
* [`<pc-sky>`](../pc-sky) — クリアカラーの代わりに背景となるスカイボックス
* [`<pc-script>`](../pc-script) — カメラ操作はカメラの隣に付けるエンジンスクリプト
* [XR のサポート](../xr.md) — カメラ要素からVRやARを開始する方法

サンプル: [Basic Shapes](https://playcanvas.github.io/web-components/examples/#basic-shapes.html)、[First Person Controller](https://playcanvas.github.io/web-components/examples/#first-person-controller.html)、[Clipping Planes](https://playcanvas.github.io/web-components/examples/#clipping-planes.html)

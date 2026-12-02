---
title: ライト推定
description: "PlayCanvasのARにおけるライト推定: ライト推定の開始、現実世界の主な光源の方向、色、強度と、球面調和関数で表されるアンビエントライトの読み取り、部屋に合わせた仮想オブジェクトのライティング。"
---

仮想オブジェクトは、周りの部屋と違うライティングで照らされていると、その場から浮いて見えます。薄暗い部屋なのに明るく照らされている、影が違う方向に落ちている、といった場合です。ライト推定は、デバイスから見た現実世界がどのように照らされているかを教えてくれます。わかるのは、窓から差し込む日光のような主な光源の方向、色、強度と、それ以外のあらゆる方向から届く光の色です。これを使って、シーンのライティングを部屋に合わせます。

## ライト推定の開始 {#starting-light-estimation}

すべてのARセッションはライト推定を要求しますが、ライト推定は開始するまで実行されません。`app.xr.lightEstimation.supported`は、ライト推定を利用できるARセッションの間は`true`になります。そのため、セッションの`start`ハンドラーでこれを確認してから開始します。

```javascript
app.xr.on('start', () => {
    if (app.xr.lightEstimation.supported) {
        app.xr.lightEstimation.start();
    }
});

app.xr.lightEstimation.on('available', () => {
    console.log('The first light estimate has arrived');
});

app.xr.lightEstimation.on('error', (err) => {
    console.error(`Light estimation failed: ${err.message}`);
});
```

最初の推定値が届くまでには少し時間がかかります。推定値が届くと`available`が`true`になり、`available`イベントが発火します。ライト推定は`app.xr.lightEstimation.end()`で停止でき、セッションが終了したときにも停止します。ライト推定ができるデバイスは多くありません。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。

## 主な光源 {#the-main-light}

ライト推定が利用可能な間、次のプロパティは、デバイスから見える最も強い光をディレクショナルライトとみなして表します。利用可能になるまでは`null`です。

| プロパティ | 説明 |
| --- | --- |
| `rotation` | [`Quat`](https://api.playcanvas.com/engine/classes/Quat.html)。現実の光と同じ向きに照らすディレクショナルライトの回転 |
| `color` | [`Color`](https://api.playcanvas.com/engine/classes/Color.html)。光の色 |
| `intensity` | 数値。ライトの`intensity`プロパティに使える光の強度で、1以上になります |

これらを毎フレーム、ディレクショナルライトにコピーします。このライトがシーンのオブジェクトを照らし、その影は部屋の影と同じ方向に落ちます。

```javascript
const light = new Entity('light');
light.addComponent('light', {
    type: 'directional',
    castShadows: true
});
app.root.addChild(light);

app.on('update', () => {
    const estimate = app.xr.lightEstimation;
    if (!app.xr.active || !estimate.available) return;

    light.setRotation(estimate.rotation);
    light.light.color = estimate.color;
    light.light.intensity = estimate.intensity;
});
```

この回転には、リグの回転は含まれていません。そのため、リグを回転させている場合は、ライトをリグの子にして、代わりにローカルの回転を設定してください。

## アンビエントライト {#ambient-light}

光は、空、壁、床など、それ以外のあらゆる場所からも届きます。`sphericalHarmonics`は、このアンビエントライトを、各方向を向いた面に届く光として、9個の球面調和関数の係数で表します。各係数は赤、緑、青の値を持ちます。値はWebXRが与える順序で27個の数値を並べた`Float32Array`で、ライト推定が利用可能になるまでは`null`です。

エンジンが自動的にこの値でシーンを照らすことはありません。`ambientSH`プロパティにこの配列を設定した[`StandardMaterial`](https://api.playcanvas.com/engine/classes/StandardMaterial.html)は、シーンのアンビエントライトと環境ライティングの代わりに、この配列でサーフェスを照らします。配列はその場で更新されるため、設定は一度だけで済みます。

```javascript
app.xr.lightEstimation.on('available', () => {
    material.ambientSH = app.xr.lightEstimation.sphericalHarmonics;
    material.update();
});

app.xr.on('end', () => {
    material.ambientSH = null;
    material.update();
});
```

WebXRは、部屋の反射をキューブマップとして推定することもできます。ただし、エンジンはまだこれをサポートしていません。

## 関連情報 {#see-also}

- [ライト](/user-manual/graphics/lighting/lights/) - ディレクショナルライトとその影
- [カメラアクセス](/user-manual/xr/ar/camera-color/) - デバイスのカメラが捉えた現実世界の画像
- [XrLightEstimation](https://api.playcanvas.com/engine/classes/XrLightEstimation.html) - APIリファレンス

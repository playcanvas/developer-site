---
title: カメラアクセス
description: "PlayCanvasのARにおけるカメラアクセス: デバイスのカメラ画像の要求、ビューごとのテクスチャとしての読み取り、マテリアルでの使用、カメラアクセスを許可するデバイス。"
---

スマートフォンのARでは、ユーザーはデバイスのカメラを通して世界を見ます。シーンは、そのカメラ画像の上に描画されます。カメラアクセスを使うと、アプリケーションはその画像を、毎フレーム更新されるテクスチャとして受け取れます。部屋を反射または屈折するマテリアル、鏡、ユーザーが撮影する静止画など、現実世界の色が必要なエフェクトに使います。

<EngineExample id="xr/ar-camera-color" title="AR Camera Color" />

## カメラアクセスの要求 {#requesting-camera-access}

ARセッションを開始するときに、カメラアクセスを要求します。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    cameraColor: true
});

app.xr.on('start', () => {
    if (!app.xr.views.availableColor) {
        console.log('This session has no camera access');
    }
});
```

`app.xr.views.supportedColor`は、アプリケーションのグラフィックスデバイスに対するカメラアクセスをブラウザーが実装している場合に`true`になります。`availableColor`は、カメラアクセスを利用できるセッションが開始したときに`true`になります。他のオプションの機能と同じく、ブラウザーやユーザーが許可しない場合、セッションはカメラアクセスなしで開始します。

カメラアクセスを許可するデバイスは多くありません。AndroidスマートフォンのChromeは許可し、Meta Questは許可しません。GoogleはAndroid XRヘッドセットについては対応を記載していません。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。Meta Quest Browserは、ヘッドセットのパススルーカメラを、[`getUserMedia()`](https://developer.mozilla.org/docs/Web/API/MediaDevices/getUserMedia)を通して通常のビデオ入力として提供します。ただし、画像をシーンと位置合わせするのに必要な、各画像のポーズは得られません。

## カメラのテクスチャ {#the-camera-texture}

画像は、セッションのビューを通して届きます。`app.xr.views`がビューの一覧です。スマートフォンでは目の種類が`XREYE_NONE`のビューが1つ、ヘッドセットでは目ごとに1つのビューがあります。ビューはセッションの開始直後に追加されます。各ビューの`textureColor`は、エンジンが毎フレームカメラ画像で更新する[`Texture`](https://api.playcanvas.com/engine/classes/Texture.html)で、カメラアクセスがない場合は`null`です。次のコードは、シーン内の四角形に画像を表示します。

```javascript
const material = new StandardMaterial();
material.useLighting = false;
material.update();

const screen = new Entity('screen');
screen.addComponent('render', { type: 'plane', material });
screen.setLocalPosition(0, 1.2, -1);
screen.setLocalEulerAngles(90, 0, 0);
screen.setLocalScale(0.4, 1, 0.3);
rig.addChild(screen);

app.xr.views.on('add', (view) => {
    if (view.eye === XREYE_NONE && view.textureColor) {
        material.emissiveMap = view.textureColor;
        material.update();
    }
});

app.xr.on('end', () => {
    material.emissiveMap = null;
    material.update();
});
```

このテクスチャはビュー自身のもので、ビューが削除されるとエンジンが破棄します。ビューはセッションの終了時に削除されるため、そのときにテクスチャの使用をやめてください。テクスチャの解像度はカメラの解像度で、画面の解像度とは異なる場合があります。

ユーザーが撮影した写真のように画像を保持するには、テクスチャのピクセルをコピーします。例えば、テクスチャを[レンダーターゲット](/user-manual/graphics/advanced-rendering/render-targets/)にレンダリングして、それを読み戻します。GPUからのピクセルの読み取りはフレームを停止させるため、毎フレームではなく一度だけ行ってください。

## プライバシー {#privacy}

カメラ画像には、ユーザーの周囲や、場合によっては他の人が写ります。カメラアクセスは、アプリケーションが必要とする場合にだけ要求してください。また、何に使うのかをユーザーに伝え、ユーザーの同意なしに画像をどこにも送信しないでください。

## 関連情報 {#see-also}

- [深度センシング](/user-manual/xr/ar/depth-sensing/) - 各ピクセルでの現実世界までの距離
- [ライト推定](/user-manual/xr/ar/light-estimation/) - カメラ画像を使わずに得られる現実世界の光
- [XrViews](https://api.playcanvas.com/engine/classes/XrViews.html)と[XrView](https://api.playcanvas.com/engine/classes/XrView.html) - APIリファレンス

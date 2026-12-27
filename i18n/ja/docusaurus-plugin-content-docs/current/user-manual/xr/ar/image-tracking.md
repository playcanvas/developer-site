---
title: 画像トラッキング
description: "PlayCanvasのARにおける画像トラッキング: セッション開始前にトラッキングする印刷画像を指定する方法、トラッキングしやすい画像の選び方、各画像の位置と回転の追跡、トラッキングの状態。"
---

画像トラッキングは、ポスター、商品ラベル、本のページなど、指定した画像を現実世界の中で見つけ、その位置と回転を追跡します。印刷されたページの上にコンテンツを置いたり、ユーザーがスマートフォンをポスターに向けたときに体験を開始したりするのに使います。

画像トラッキングは実験的な機能です。実装しているのはAndroidスマートフォンのChromeだけで、それも**WebXR Incubations**フラグ（`chrome://flags/#webxr-incubations`）を有効にした場合に限られます。そのため、ユーザーはブラウザーの設定を変更しないと使えません。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。現時点でどのモバイルブラウザーでも画像をトラッキングできるようにするには、[サードパーティのフレームワーク](/user-manual/xr/ar/third-party-frameworks/)を使用してください。

## 画像の指定 {#providing-images}

トラッキングする画像は、セッションの開始前に、それぞれの現実世界での幅（メートル単位）と一緒にエンジンに渡します。`app.xr.imageTracking.add()`は[`XrTrackedImage`](https://api.playcanvas.com/engine/classes/XrTrackedImage.html)を返します。このオブジェクトが、セッション中にその画像を追跡します。

```javascript
// 幅40 cmのポスター
const poster = new Image();
poster.src = 'poster.jpg';
await poster.decode();

const trackedPoster = app.xr.imageTracking.add(poster, 0.4);
```

画像には、`<img>`、`<canvas>`、ビデオフレーム、`ImageBitmap`、`Blob`、`ImageData`を使えます。セッションの実行中や、ブラウザーが画像トラッキングを実装していない場合、`add()`は`null`を返します。ブラウザーが実装しているかどうかは、`app.xr.imageTracking.supported`でわかります。`app.xr.imageTracking.images`は画像の一覧で、`remove()`は画像を1つ削除します。削除も、セッションとセッションの間でしか行えません。

次に、セッションを開始するときに画像トラッキングを要求します。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    imageTracking: true
});
```

セッションが開始すると、デバイスは各画像を確認します。`trackedPoster.trackable`は、デバイスがトラッキングできない画像の場合に`false`になります。また、画像をまったく処理できない場合は、`app.xr.imageTracking`が`error`を発火します。画像の準備ができると、`available`が`true`になります。

## 画像の選び方 {#choosing-images}

どれだけうまくトラッキングできるかは、画像によって決まります。

- **細部。** 細部とコントラストが豊富で、それが画像全体に広がっている画像は、うまくトラッキングできます。広い単色の領域、繰り返しのパターン、テキストだけの画像は、トラッキングしにくくなります。
- **解像度。** 300 × 300ピクセル以上にします。それより解像度を上げても、トラッキングは向上しません。
- **色。** 色は影響しないため、グレースケールの画像にすればダウンロードサイズを小さくできます。
- **幅。** 印刷した画像の幅を測ってください。幅が間違っていると、デバイスが画像の大きさを自分で測定するまで、コンテンツが間違った距離に置かれます。

## 画像の追跡 {#following-an-image}

トラッキングされた画像の`getPosition()`と`getRotation()`は、[トラッキング空間](/user-manual/xr/sessions/#tracking-space)でのポーズを返します。画像のローカルのY軸は、画像の表面から外側、つまり見る人の方を向いています。画像に追従させるものは[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)の子にし、画像がトラッキングされている間、毎フレームそのローカルの位置と回転を設定します。

```javascript
const model = new Entity('model');
model.addComponent('render', { type: 'box' });
model.setLocalScale(0.1, 0.1, 0.1);
model.enabled = false;
rig.addChild(model);

trackedPoster.on('tracked', () => {
    model.enabled = true;
});

trackedPoster.on('untracked', () => {
    model.enabled = false;
});

app.on('update', () => {
    if (!trackedPoster.tracking) return;
    model.setLocalPosition(trackedPoster.getPosition());
    model.setLocalRotation(trackedPoster.getRotation());
    // ボックスをポスターの上に立たせる
    model.translateLocal(0, 0.05, 0);
});
```

トラッキングされた画像は、デバイスが画像を見つけると`tracked`を、見失うと`untracked`を発火します。現在どちらの状態かは`tracking`でわかります。画像が視界の外にある間も、デバイスは画像が動いていないと仮定して、最後のポーズを報告し続けることがあります。このとき、`emulated`は`true`になります。これを使えば、壁に貼ったポスターの上のコンテンツはその場に残し、ユーザーが動かした可能性のあるページの上のコンテンツは隠す、といった使い分けができます。

## 関連情報 {#see-also}

- [サードパーティのフレームワーク](/user-manual/xr/ar/third-party-frameworks/) - WebXRのないブラウザーでの画像トラッキング
- [WebXR: AR Image Tracking](/tutorials/webxr-ar-image-tracking/) - エディターで画像をトラッキングするチュートリアル
- [XrImageTracking](https://api.playcanvas.com/engine/classes/XrImageTracking.html)と[XrTrackedImage](https://api.playcanvas.com/engine/classes/XrTrackedImage.html) - APIリファレンス

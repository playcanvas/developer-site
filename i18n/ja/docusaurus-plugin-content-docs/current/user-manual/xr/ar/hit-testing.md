---
title: ヒットテスト
description: "PlayCanvasのARヒットテストについて、ユーザーの視点、画面のタップ、任意のレイから現実世界の表面にレイを飛ばす方法、結果の読み取り、配置用のレティクルの表示、ユーザーがセレクトした場所へのコンテンツの配置、アンカーの設定を説明します。"
---

ヒットテストは、現実世界に向けてレイを飛ばし、床、壁、テーブルなど、デバイスが把握している表面とレイが交わる最も近い点を見つけます。結果には位置と、表面に沿って平らに置かれる回転が含まれます。そのため、ヒットテストはARでコンテンツを配置する一般的な方法になっています。物が置かれる場所をユーザーに示し、ユーザーがセレクトしたらそこに置きます。

<video autoPlay muted loop controls playsInline src="/video/xr-hit-testing.mp4" style={{width: '100%', height: 'auto'}} />

<EngineExample id="xr/ar-hit-test" title="AR Hit Test" />

## ヒットテストの開始 {#starting-a-hit-test}

すべてのARセッションはヒットテストを要求するため、自分で要求する必要はありません。`app.xr.hitTest.supported`は、ブラウザーがヒットテストを実装している場合に`true`になり、`available`は、セッションでヒットテストを利用できるようになると`true`になります。ヒットテストは**ヒットテストソース**から実行します。各ソースは毎フレームレイを飛ばし、レイが表面と交わったフレームごとに`result`を発火します。ソースは、セッションの開始後に開始します。

```javascript
app.xr.on('start', () => {
    if (!app.xr.hitTest.available) return;

    // ユーザーの視界の中心から真正面にレイを飛ばす
    app.xr.hitTest.start({
        callback: (err, hitTestSource) => {
            if (err) {
                console.error(`Failed to start a hit test: ${err.message}`);
                return;
            }
            hitTestSource.on('result', (position, rotation) => {
                console.log(`The view meets a surface at ${position}`);
            });
        }
    });
});
```

ソースは非同期に開始し、コールバックにはエラーか新しい[`XrHitTestSource`](https://api.playcanvas.com/engine/classes/XrHitTestSource.html)が渡されます。`hitTestSource.remove()`でソースを停止できます。また、セッションが終了するとすべてのソースが停止するため、セッションごとに`start`ハンドラーの中でソースを開始し直してください。

ヒットテストが見つけられるのは、デバイスが検出済みのものだけです。Meta Quest 3のようなヘッドセットは、セッションが始まるとすぐに部屋の表面を検出します。スマートフォンは、ユーザーが動かすのに合わせてカメラの画像から表面を見つけていくため、ヒットテストが結果を返すのは、数秒間周囲を映した後になります。それまでは、スマートフォンを床の上でゆっくり動かすようユーザーに促してください。

## 結果 {#results}

`result`のハンドラーには、最も近いヒットの位置と回転、ヒットが属する入力ソース（[画面のタップ](#hit-tests-from-screen-taps)の場合）、そしてブラウザーの[`XRHitTestResult`](https://developer.mozilla.org/docs/Web/API/XRHitTestResult)が渡されます。

- **ポーズはトラッキング空間で与えられる。** ヒットテストの結果は、カメラのローカルのポーズと同じく、[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)を基準にしています。結果は、リグの子のローカルの位置と回転として使用してください。[トラッキング空間](/user-manual/xr/sessions/#tracking-space)を参照してください。
- **回転のY軸は表面の法線になる。** 法線は、床やテーブルでは上を向き、壁では壁から部屋の内側を向きます。そのため、この回転で配置したオブジェクトは表面の上に立ちます。
- **ベクトルは再利用される。** 位置と回転は次の結果で上書きされるため、保持する場合はコピーしてください。
- **ヒットがなければイベントもない。** レイが何とも交わらないフレームでは`result`が発火しないため、結果に追従するコンテンツは、最後の結果が置いた場所に留まります。

`app.xr.hitTest`も、すべてのソースについて`result`を発火します。この場合は、他の引数の前にソースが渡されます。

## レティクルの表示 {#showing-a-reticle}

レティクルは、ユーザーの視界の中央で表面の上に置かれるリングで、コンテンツが置かれる場所をユーザーに示します。レティクルはリグの子にし、結果が届くたびにその位置へ動かして、結果がないフレームでは非表示にします。各フレームで結果はアプリケーションの`update`イベントより前に届くため、`update`でそのフレームに結果があったかどうかを判断できます。

```javascript
const reticle = new Entity('reticle');
reticle.addComponent('render', { type: 'torus' });
reticle.setLocalScale(0.2, 0.02, 0.2);
reticle.enabled = false;
rig.addChild(reticle);

let hitThisFrame = false;

app.xr.on('start', () => {
    app.xr.hitTest.start({
        callback: (err, hitTestSource) => {
            if (err) return;
            hitTestSource.on('result', (position, rotation) => {
                reticle.setLocalPosition(position);
                reticle.setLocalRotation(rotation);
                hitThisFrame = true;
            });
        }
    });
});

app.on('update', () => {
    reticle.enabled = app.xr.active && hitThisFrame;
    hitThisFrame = false;
});
```

## コンテンツの配置 {#placing-content}

ユーザーがセレクトしたら、レティクルの位置に何かのコピーを置きます。セレクトは、スマートフォンでは画面上の任意の場所のタップ、ヘッドセットではトリガーを引く操作かピンチです。

```javascript
const placeBox = (position, rotation) => {
    const box = new Entity('box');
    box.addComponent('render', { type: 'box' });
    box.setLocalScale(0.2, 0.2, 0.2);
    rig.addChild(box);

    // 法線に沿って高さの半分だけ上げ、箱を表面の上に立たせる
    box.setLocalPosition(position);
    box.setLocalRotation(rotation);
    box.translateLocal(0, 0.1, 0);
};

app.xr.input.on('select', () => {
    if (reticle.enabled) {
        placeBox(reticle.getLocalPosition(), reticle.getLocalRotation());
    }
});
```

デバイスは部屋の推定を絶えず改善し続けるため、固定のポーズに置いたコンテンツは、長いセッションの間に元の場所からずれていくことがあります。その場所に留めるには、[アンカー](#anchoring-results)を設定してください。

## 画面のタップからのヒットテスト {#hit-tests-from-screen-taps}

スマートフォンでは、画面の中心を置きたい場所に向けてもらう代わりに、置きたい場所をタップしてもらうこともできます。各タップは、プロファイルが`'generic-touchscreen'`の[一時的な入力ソース](/user-manual/xr/input-sources/#kinds-of-input-source)で、指が画面に触れている間だけ存在します。このプロファイルを指定して開始したヒットテストソースは、すべてのタップのレイを飛ばし、結果ごとにそのタップの入力ソースを渡します。

```javascript
// 画面に触れている各タップの最新のヒット
const tapHits = new Map();

app.xr.on('start', () => {
    app.xr.hitTest.start({
        profile: 'generic-touchscreen',
        callback: (err, hitTestSource) => {
            if (err) return;
            hitTestSource.on('result', (position, rotation, inputSource) => {
                tapHits.set(inputSource, {
                    position: position.clone(),
                    rotation: rotation.clone()
                });
            });
        }
    });
});

// 指が離れたときに、タップした場所に箱を置く
app.xr.input.on('selectend', (inputSource) => {
    const hit = tapHits.get(inputSource);
    tapHits.delete(inputSource);
    if (hit) {
        placeBox(hit.position, hit.rotation);
    }
});
```

ブラウザーがタップの結果を報告し始めるのは、指が触れた少し後なので、タップの開始時にはまだ結果がありません。この例でタップの終了時に箱を置いているのは、このためです。ごく短いタップは結果が届く前に終わり、何も置きません。

`inputSource.hitTestStart()`は、その入力ソース自身のプロファイルで、その入力ソースの結果だけを扱うソースを開始します。入力ソースは、結果ごとに`hittest:result`を発火します。これはプロファイルのオプションと同じく、WebXRの一時的な入力向けのヒットテストを使います。WebXRの仕様では、このヒットテストはタップのような一時的な入力ソースにしか提供されません。コントローラーや手にも提供するブラウザーもありますが、それに頼らないでください。コントローラーや手が部屋の中で指している場所を見つけるには、そのレイを[検出された平面](/user-manual/xr/ar/plane-detection/)や[メッシュ](/user-manual/xr/ar/mesh-detection/)に対してテストするか、[WebXRを直接使って](/user-manual/xr/sessions/#using-webxr-directly)、そのターゲットレイ空間のヒットテストソースを開始してください。

## その他のレイ {#other-rays}

ソースのレイは参照空間の原点から始まり、その空間の負のZ軸方向を向きます。デフォルトの空間はビューアーの空間`XRSPACE_VIEWER`で、ユーザーの頭と一緒に動きます。その空間で別のレイを飛ばすには、`offsetRay`を設定します。例えば、ユーザーの前方の床を下向きに指すレイは次のようになります。

```javascript
// ユーザーの頭から、向いている方向の45度下へ
const ray = new Ray(new Vec3(0, 0, 0), new Vec3(0, -1, -1).normalize());

app.xr.hitTest.start({
    spaceType: XRSPACE_VIEWER,
    offsetRay: ray,
    callback: (err, hitTestSource) => {
        if (err) return;
        hitTestSource.on('result', (position) => {
            console.log(`The ground ahead is at ${position}`);
        });
    }
});
```

開始後にソースのレイを変更することはできません。部屋に固定されたレイを飛ばすには、`XRSPACE_LOCALFLOOR`などのセッションの参照空間でソースを開始し、`offsetRay`をトラッキング空間で指定します。

`entityTypes`は、レイが当たる対象を配列で指定します。指定できるのは、デフォルトである平面（`XRTRACKABLE_PLANE`）、スマートフォンがトラッキングする特徴点である点（`XRTRACKABLE_POINT`）、メッシュ（`XRTRACKABLE_MESH`）です。ブラウザーのサポート状況はまちまちです。Chromeでは実験的なフラグを有効にしたときにしか使われず、また、知らないタイプを指定されたブラウザーはソースの開始に失敗します。そのため、対象のデバイスでテストしていない限り、この指定は省略してください。

## 結果へのアンカーの設定 {#anchoring-results}

ヒットテストの結果から作成した[アンカー](/user-manual/xr/ar/anchors/)は、ヒットテストが見つけた表面に取り付けられ、デバイスが部屋の推定を改善するのに合わせてその表面に追従します。そのため、アンカー上のコンテンツはその場所に留まります。結果にアンカーを設定できるのはその結果が属するフレームの中だけなので、[アンカーの作成](/user-manual/xr/ar/anchors/#creating-anchors)で示しているように、`result`ハンドラーの中でアンカーを作成してください。アンカーは、セッションの開始時に要求してください。

## 関連情報 {#see-also}

- [アンカー](/user-manual/xr/ar/anchors/) - 配置したコンテンツをその場所に留める
- [平面検出](/user-manual/xr/ar/plane-detection/) - ヒットテストが見つける表面と、その輪郭とラベル
- [WebXR AR: Hit Test](/tutorials/webxr-ar-hit-test/) - エディターでヒットテストを構築するチュートリアル
- [XrHitTest](https://api.playcanvas.com/engine/classes/XrHitTest.html)と[XrHitTestSource](https://api.playcanvas.com/engine/classes/XrHitTestSource.html) - APIリファレンス

---
title: ハンドトラッキング
description: "PlayCanvasのXRでトラッキングされた手について、ピンチでセレクトし握りこぶしでスクイーズする入力ソースとしての手、手の25個のジョイントとそのポーズ、手の描画、トラッキングの喪失と回復への対応、ジェスチャーの検出、手を前提にした設計を説明します。"
---

ユーザーの手をトラッキングするデバイスでは、それぞれの手が、各ジョイントの位置と回転を持つ[入力ソース](/user-manual/xr/input-sources/)になります。ユーザーはコントローラーを使わずに、自分の手で指し示したり、ピンチしたり、グラブしたりできます。すべてのセッションがハンドトラッキングを要求するため、デバイスがハンドトラッキングを提供していれば、手は常に使えます。[オプションと機能](/user-manual/xr/sessions/#options-and-features)を参照してください。

![ヘッドセットから見た、トラッキングされたユーザーの手。各ジョイントに球があり、各指のジョイントが線で結ばれています。指先はオレンジ色です。左手の小指のジョイント、手首、親指の先には、それぞれの名前のラベルが付いています。](/img/user-manual/xr/hand-tracking/hand-joints.webp)

<EngineExample id="xr/xr-hands" title="XR Hands" />

## 入力ソースとしての手 {#hands-as-input-sources}

トラッキングされた手の入力ソースには、[`XrHand`](https://api.playcanvas.com/engine/classes/XrHand.html)である`hand`プロパティがあります。ハンドトラッキングのない入力ソースでは、このプロパティは`null`です。手は、ほとんどの点でコントローラーと同じように機能します。

- **セレクトはピンチです。** 親指と人差し指でつまむ動作がセレクトになります。
- **スクイーズは握りこぶしです。** 4本の指を曲げて握りこぶしを作ると、エンジンがその手のスクイーズイベントを発火します。
- **レイは親指と人差し指の間から出ます。** レイは手のひらの前方を向きます。エンジンがジョイントからレイを計算します。

手にはグリップポーズがないため、`getPosition()`、`getRotation()`、`getLinearVelocity()`は`null`を返します。代わりに[ジョイント](#joints)を使用してください。手がゲームパッドを持つこともあります。Meta Questでは、手のゲームパッドはピンチをボタン0として持ち、軸はありません。

エンジン2.25からは、コントローラーも`hand`を持つことがあります。SteamVRなど一部のランタイムは、コントローラーの指センサーから手のポーズを作ります。そのコントローラーは、グリップポーズ、レイ、スクイーズをそのまま持ちます。コントローラーと素手を見分けるには、コントローラーだけが持つ`grip`を確認してください。

Meta Questは、ユーザーがコントローラーを置いたり手に取ったりすると、コントローラーと手を切り替えます。そのとき、コントローラーの入力ソースが削除されて手の入力ソースが追加されるか、その逆が起こります。そのため、`add`と`remove`に従うコードは、どちらにも対応できます。

Apple Vision Proでは、手はジョイントのポーズを提供しますが、セレクトやスクイーズは行いません。ユーザーは視線とピンチでセレクトします。これは、手とは別の[一時的な入力ソース](/user-manual/xr/input-sources/#kinds-of-input-source)です。

## ジョイント {#joints}

手には25個のジョイントがあります。手首に1つ、親指に4つ、その他の各指に5つです。ジョイントの名前は、[WebXR Hand Input](https://www.w3.org/TR/webxr-hand-input-1/#skeleton-joints-section)仕様に従っています。

| 部位 | ジョイント（手首から順に） |
| --- | --- |
| 手首 | `wrist` |
| 親指 | `thumb-metacarpal`、`thumb-phalanx-proximal`、`thumb-phalanx-distal`、`thumb-tip` |
| その他の各指 | `index-finger-metacarpal`、`index-finger-phalanx-proximal`、`index-finger-phalanx-intermediate`、`index-finger-phalanx-distal`、`index-finger-tip`。`middle-finger`、`ring-finger`、`pinky-finger`も同じ構成です |

`XrHand`は、ジョイントをいくつかの形で提供します。

| プロパティまたはメソッド | 戻り値 |
| --- | --- |
| `joints` | すべてのジョイント。手首、続いて親指から小指までの各指のジョイントの順に並びます |
| `fingers` | 親指（インデックス0）から小指（インデックス4）までの5本の指。それぞれが`joints`と`tip`を持ちます |
| `tips` | 5つの指先 |
| `wrist` | 手首のジョイント |
| `getJointById(id)` | `'index-finger-tip'`など、その名前を持つジョイント。なければ`null` |

各ジョイントは[`XrJoint`](https://api.playcanvas.com/engine/classes/XrJoint.html)です。`getPosition()`と`getRotation()`は、[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)のトランスフォームを適用した、ワールド空間でのジョイントのポーズを返します。`radius`はジョイントから皮膚の表面までの距離（メートル単位）で、ジョイントに描画するもののサイズを決めるのに役立ちます。`id`はジョイントの名前、`finger`はジョイントが属する指（手首では`null`）で、`isWrist`と`isTip`はジョイントの種類を表します。

ジョイントの負のZ軸は、骨に沿って指先の方向を向きます。負のY軸は、手のひら側から外へ向きます。

## 手の描画 {#drawing-hands}

[`XrControllers`](/user-manual/xr/controllers/#controller-models)スクリプトは、トラッキングされた各手のモデルを描画し、モデルのボーンをジョイントに合わせて動かします。

手を独自の方法で描画するには、手が追加されたときにその手の形状を作成し、毎フレームそれらをジョイントの位置に動かします。次のコードは、各ジョイントに球を描画します。

```javascript
const hands = new Map();

app.xr.input.on('add', (inputSource) => {
    if (!inputSource.hand) return;

    // ジョイントごとに球を1つ作成する
    const spheres = inputSource.hand.joints.map(() => {
        const sphere = new Entity();
        sphere.addComponent('render', { type: 'sphere' });
        app.root.addChild(sphere);
        return sphere;
    });
    hands.set(inputSource, spheres);

    inputSource.once('remove', () => {
        for (const sphere of spheres) {
            sphere.destroy();
        }
        hands.delete(inputSource);
    });
});

app.on('update', () => {
    for (const [inputSource, spheres] of hands) {
        const { joints, tracking } = inputSource.hand;
        joints.forEach((joint, i) => {
            const sphere = spheres[i];
            sphere.enabled = tracking;
            sphere.setPosition(joint.getPosition());
            sphere.setRotation(joint.getRotation());

            const size = joint.radius * 2;
            sphere.setLocalScale(size, size, size);
        });
    }
});
```

## トラッキング {#tracking}

デバイスはカメラで手をトラッキングします。そのため、手がカメラの視野から出たとき、もう一方の手の陰に隠れたとき、速く動きすぎたときには、その手を見失います。手がトラッキングされていない間は`hand.tracking`が`false`になり、ジョイントは最後のポーズを保ちます。手は、トラッキングを失うと`trackinglost`を、トラッキングを回復すると`tracking`を発火します。

```javascript
app.xr.input.on('add', (inputSource) => {
    const hand = inputSource.hand;
    if (!hand) return;

    hand.on('trackinglost', () => {
        console.log(`Lost the ${inputSource.handedness} hand`);
    });
    hand.on('tracking', () => {
        console.log(`Found the ${inputSource.handedness} hand`);
    });
});
```

[手の描画](#drawing-hands)の例のように、手がトラッキングされていない間は、その手のために描画したものを非表示にしてください。`XrControllers`も手のモデルを非表示にします。手がトラッキングされていない間も、入力ソースはリストに残ります。

## ジェスチャー {#gestures}

エンジンが検出するジェスチャーは、セレクトとしてのピンチと、スクイーズとしての握りこぶしの2つです。それ以外のジェスチャーは、ジョイントのポーズを比較して検出します。次のコードは、親指と各指先の距離を測り、どの指とのピンチでも検出します。

```javascript
// 親指が指の先に触れているかどうか。fingerは1（人差し指）〜4（小指）
const isPinching = (hand, finger) => {
    const thumb = hand.fingers[0].tip.getPosition();
    const tip = hand.fingers[finger].tip.getPosition();
    return thumb.distance(tip) < 0.015;
};
```

また、次のコードは、ユーザーが手のひらを上に向けて見るときのように、手のひらがユーザーの方を向いているかどうかを確認します。

```javascript
const palm = new Vec3();
const toHead = new Vec3();

// 手のひらがカメラの方を向いているかどうか
const palmFacesUser = (hand, camera) => {
    const wrist = hand.wrist;

    // 手首のジョイントの負のY軸は、手のひらから外へ向く
    wrist.getRotation().transformVector(Vec3.DOWN, palm);
    toHead.sub2(camera.getPosition(), wrist.getPosition()).normalize();
    return palm.dot(toHead) > 0.5;
};
```

トラッキングにはノイズがあるため、ジェスチャーが終わる条件には、始まる条件よりも余裕を持たせてください。例えば、ピンチを1.5 cmで開始して3 cmで終了すると、しきい値付近のピンチがオンとオフを繰り返すことがありません。指先でボタンを押す方法は、[ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/#pressing-with-a-fingertip)で説明しています。

## 手を前提にした設計 {#designing-for-hands}

- **手にはサムスティックがありません。** [`XrNavigation`](/user-manual/xr/locomotion/)スクリプトのように、ピンチでテレポートできるようにしてください。コントローラーのボタンで行う操作にも、別の方法を用意してください。
- **ターゲットを大きくする。** トラッキングされた手のレイは、コントローラーのレイほど安定しません。ボタンなどのターゲットはコントローラー向けよりも大きくし、手の届く範囲に置いてください。
- **システムジェスチャーを妨げない。** Meta Questでは、手のひらをユーザーに向けてピンチすると、システムメニューが開きます。このジェスチャーを他の用途に使わないでください。`XrNavigation`は、このようなピンチを無視します。
- **手を低い位置に保つ。** 体の前で手を上げ続けると疲れます。操作は短くし、肩より下の、体に近い位置で行えるようにしてください。
- **フィードバックを返す。** 手で触って確かめられるボタンがないため、ピンチや押下がうまくいったことを、ユーザーが目や耳で確認できるようにしてください。

## 関連情報 {#see-also}

- [入力ソース](/user-manual/xr/input-sources/) - レイ、セレクトとスクイーズ、利き手（どちらの手か）
- [ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/) - 手とコントローラーによる、オブジェクトのグラブとボタンの押下
- [XRのUI](/user-manual/user-interface/xr/#xr-menus) - 手のひらの上に表示される、`XrMenu`スクリプトのメニュー
- [XrHand](https://api.playcanvas.com/engine/classes/XrHand.html)と[XrJoint](https://api.playcanvas.com/engine/classes/XrJoint.html) - APIリファレンス

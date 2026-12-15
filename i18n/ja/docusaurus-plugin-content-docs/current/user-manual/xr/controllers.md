---
title: コントローラー
description: "PlayCanvasのXRコントローラーについて、グリップポーズと手に物を持たせる方法、XrControllersスクリプトによるコントローラーモデルの描画、xr-standardのゲームパッドマッピングによるボタン、トリガー、サムスティックの読み取り、ハプティックパルス、コントローラーの速度を説明します。"
---

コントローラーは、ユーザーが手に持つ[入力ソース](/user-manual/xr/input-sources/)です。すべての入力ソースが持つレイ、セレクト、スクイーズに加えて、ユーザーの手がコントローラーを握る位置を表す**グリップポーズ**と、ゲームパッドを持ちます。ゲームパッドには、ボタン、トリガー、サムスティックがあり、通常は振動するモーターも備わっています。このページでは、これらのそれぞれと、シーンにコントローラーを描画するエンジンの`XrControllers`スクリプトについて説明します。

![Meta Quest 3の左右のコントローラー。トリガー、グリップ、サムスティック、左コントローラーのXボタンとYボタン、右コントローラーのAボタンとBボタンに、ゲームパッドにおける各ボタンとサムスティックの軸のインデックスが示されている](/img/user-manual/xr/controllers/controllers.webp)

<EngineExample id="xr/vr-controllers" title="VR Controllers" />

## グリップポーズ {#the-grip-pose}

ユーザーが手に持つ入力ソースでは、`inputSource.grip`が`true`になります。グリップポーズは、コントローラーを握ったユーザーの手の位置と回転です。`getPosition()`と`getRotation()`は、[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)のトランスフォームを適用したワールド空間でグリップポーズを返します。グリップポーズのない入力ソースでは`null`を返します。ユーザーの手に何かを持たせるには、毎フレーム、そのポーズを対象にコピーします。

```javascript
app.on('update', () => {
    for (const inputSource of app.xr.input.inputSources) {
        if (inputSource.grip && inputSource.handedness === XRHAND_RIGHT) {
            // 懐中電灯をユーザーの右手に持たせ続ける
            flashlight.setPosition(inputSource.getPosition());
            flashlight.setRotation(inputSource.getRotation());
        }
    }
});
```

グリップポーズの原点は、曲げたユーザーの指の中心にあります。負のZ軸はコントローラーの持ち手に沿って親指の先の方向を指し、正のY軸はおおむねユーザーの腕に沿って後方を指します。X軸は、右手では手の甲から外へ、左手では手の甲に向かって内へ向きます。手に持たせるオブジェクトは、これに合わせてモデリングするか、グリップに追従するエンティティの子にして、必要なだけオフセットしてください。

`getLocalPosition()`と`getLocalRotation()`は、同じポーズをリグに対する相対値で返します。レイと同様に、これらのメソッドが返すベクトルとクォータニオンは、入力ソースが使い回すものです。

トラッキングされた手にはグリップポーズがありません。代わりに[手](/user-manual/xr/hand-tracking/#joints)のジョイントを使用してください。

## コントローラーモデル {#controller-models}

`XrControllers`スクリプトは、各コントローラーとトラッキングされた手のモデルを描画し、毎フレーム動かします。[はじめに](/user-manual/xr/using-webxr/#your-first-vr-scene)では、エンジンのコード、エディター、React、Web Componentsのそれぞれで、このスクリプトをリグに追加しています。入力ソースが追加されると、スクリプトはその[プロファイル](/user-manual/xr/input-sources/#profiles)を順番にWebXR Input Profilesのアセットから探し、その手に対して最初に見つかったプロファイルのモデルを読み込みます。入力ソースがなくなるとモデルを削除し、システムメニューが開いている間など、デバイスがトラッキングしていない間はモデルを非表示にします。

スクリプトは、プロファイルとモデルをjsDelivrのCDNから読み込みます。オフラインでも動作させる場合など、これらを自分で配信するには、[`@webxr-input-profiles/assets`](https://www.npmjs.com/package/@webxr-input-profiles/assets) npmパッケージの`dist/profiles`フォルダーをサーバーにコピーし、スクリプトの`basePath`属性にそのURLを設定します。

```javascript
rig.script.create(XrControllers, {
    properties: {
        basePath: '/assets/webxr-input-profiles'
    }
});
```

このスクリプトは、2つのアプリケーションイベントを発火します。`xr:controller:add`はモデルの読み込みが完了したときに発火し、入力ソースとそのモデルのエンティティが渡されます。`xr:controller:remove`には入力ソースが渡されます。

```javascript
app.on('xr:controller:add', (inputSource, entity) => {
    console.log(`Showing the ${inputSource.handedness} ${inputSource.hand ? 'hand' : 'controller'}`);
});
```

ユーザーがコントローラーの代わりとなる道具を持っている間など、すべてのモデルを非表示にするには、スクリプトの`visible`プロパティを`false`に設定します。代わりに独自のモデルを描画するには、このスクリプトを使わずに、`add`ハンドラーで入力ソースごとにモデルを追加し、懐中電灯の例と同じように`update`でグリップポーズへ移動させます。

このスクリプトが描画するのは、スクリプトの開始後に追加された入力ソースだけです。セッションの開始前に追加してください。

## ボタンとサムスティック {#buttons-and-thumbsticks}

`inputSource.gamepad`は、コントローラーのボタンとサムスティックの状態を持つ[`Gamepad`](https://developer.mozilla.org/docs/Web/API/Gamepad)オブジェクトです。ゲームパッドのない入力ソースでは`null`になります。その`mapping`は`'xr-standard'`で、これによって`buttons`配列と`axes`配列の先頭の要素の意味が決まっています。

| インデックス | `buttons` | `axes` |
| --- | --- | --- |
| 0 | トリガー（セレクトを行う） | タッチパッドのX |
| 1 | グリップ（スクイーズを行う） | タッチパッドのY |
| 2 | タッチパッド | サムスティックのX。-1（左）から1（右）まで |
| 3 | サムスティックの押し込み | サムスティックのY。-1（前）から1（後ろ）まで |

コントローラーにない入力は、押されることがなく値が0のプレースホルダーになります。また、配列の末尾にあたるものは省略されます。インデックス3より後に何が来るかは、コントローラーのプロファイルに記載されています。Meta Questのコントローラーでは、ボタン4と5は、右コントローラーではAとB、左コントローラーではXとYです。

各ボタンは`pressed`、`touched`、`value`を持ちます。`value`は、トリガーとグリップでは0から1までの値をとります。ブラウザーはゲームパッドを毎フレーム更新しますが、イベントを発火するのはセレクトとスクイーズだけです。その他のボタンについては、状態を前のフレームと比較します。

```javascript
const wasPressed = new Map();

app.on('update', () => {
    for (const inputSource of app.xr.input.inputSources) {
        const gamepad = inputSource.gamepad;
        if (!gamepad) continue;

        // 右コントローラーのA、または左コントローラーのX
        const pressed = gamepad.buttons[4]?.pressed ?? false;
        if (pressed && !wasPressed.get(inputSource)) {
            console.log(`Pressed button 4 (${inputSource.handedness})`);
        }
        wasPressed.set(inputSource, pressed);

        // サムスティック。中心付近の小さな動きは無視する
        const x = gamepad.axes[2] ?? 0;
        const y = gamepad.axes[3] ?? 0;
        if (Math.hypot(x, y) > 0.2) {
            console.log(`Thumbstick at ${x.toFixed(2)}, ${y.toFixed(2)} (${inputSource.handedness})`);
        }
    }
});
```

`?.`演算子と`??`演算子により、ゲームパッドが省略しているボタンと軸はそれぞれ`false`と0になります。トラッキングされた手もゲームパッドを持つことがあります。Meta Questでは、手のボタン0はピンチで、軸はありません。ゲームパッドがあるからといってコントローラーだとみなさず、使用するボタンと軸があるかどうかを確認してください。

## ハプティクス {#haptics}

振動できるコントローラーは、ゲームパッドの`hapticActuators`にモーターを列挙します。パルスには、0から1までの強さと、ミリ秒単位の長さを指定します。

```javascript
// セレクトのたびに短く振動させる
app.xr.input.on('select', (inputSource) => {
    inputSource.gamepad?.hapticActuators?.[0]?.pulse(0.6, 50);
});
```

すべてのブラウザーとコントローラーがハプティクスをサポートしているわけではないため、上の例のように、使用する前にアクチュエーターがあることを確認してください。パルスは短くし、ボタンを押した、物を拾ったなど、アクションが行われたことを伝えるために使用してください。

## 速度 {#velocity}

`inputSource.getLinearVelocity()`は、コントローラーの速度、つまり動いている向きと速さを、ワールド空間のベクトルとしてメートル毎秒で返します。速度がまだわからない間は`null`を返します。エンジンは、ブラウザーが報告する速度を使うか、直近の数フレームにおけるコントローラーの動きから速度を推定します。ユーザーが手を離した物を投げるのに使用します。[投げる](/user-manual/xr/pointing-and-grabbing/#throwing)を参照してください。

この速度は、部屋の中でのコントローラーの動きです。リグの動きは含まれないため、ユーザーが投げる間にリグが動いている場合は、リグ自体の速度を加算してください。トラッキングされた手にはグリップポーズがないため、速度もありません。

## 関連情報 {#see-also}

- [入力ソース](/user-manual/xr/input-sources/) - レイ、セレクトとスクイーズ、利き手、プロファイル
- [ハンドトラッキング](/user-manual/xr/hand-tracking/) - トラッキングされた手とそのジョイント
- [ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/) - オブジェクトをつかむ、運ぶ、投げる操作
- [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) - プロファイルのレジストリとコントローラーのモデル

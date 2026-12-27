---
title: 入力ソース
description: "PlayCanvasのXR入力について、コントローラーやトラッキングされた手から画面のタップ、Apple Vision Proの視線とピンチまでの入力ソースの種類、入力ソースの追加と削除への対応、レイ、セレクトとスクイーズのアクション、利き手とプロファイル、入力ソースによるユーザーインターフェースの操作を説明します。"
---

入力ソースとは、XRセッションでユーザーが指し示したり操作したりするために使うもののことです。両手に持ったコントローラー、トラッキングされた手、スマートフォンの画面のタップ、Apple Vision Proでの視線とピンチなどがあります。エンジンはそれぞれを[`XrInputSource`](https://api.playcanvas.com/engine/classes/XrInputSource.html)として表します。`XrInputSource`は、シーンを指すレイと、**セレクト**という主要なアクションを持ちます。レイとセレクトを扱うコードは、どの種類の入力ソースでも動作します。

![外から見た、ヘッドセットを着けたユーザー。右手のコントローラーがボックスにレイを向けており、手が握る位置にグリップの軸が描かれている。トラッキングされた左手も、親指と人差し指の間から独自のレイを向けている](/img/user-manual/xr/input-sources/input-sources.webp)

このページでは、すべての入力ソースに共通する内容を扱います。コントローラーと手だけが持つものについては[コントローラー](/user-manual/xr/controllers/)と[ハンドトラッキング](/user-manual/xr/hand-tracking/)で、それらを使ったインタラクションの構築については[ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/)で説明します。

## 入力ソースの種類 {#kinds-of-input-source}

入力ソースの`targetRayMode`は、その入力ソースの種類と、レイの始点を示します。

| `targetRayMode` | 定数 | 内容 | レイ |
| --- | --- | --- | --- |
| `'tracked-pointer'` | `XRTARGETRAY_POINTER` | コントローラー、またはトラッキングされた手 | コントローラーの前端、または親指と人差し指の間から、ユーザーが指す方向へ |
| `'transient-pointer'` | | Apple Vision Proでの視線とピンチ | ユーザーの両目の間から、ピンチしたときに見ていたものへ |
| `'screen'` | `XRTARGETRAY_SCREEN` | ARでのスマートフォンの画面へのタッチ | 画面から、ユーザーがタッチした点を通って、シーンの中へ |
| `'gaze'` | `XRTARGETRAY_GAZE` | Google CardboardなどのVRビューアーに入れたスマートフォンでの、ユーザーの頭 | ユーザーの頭から、顔が向いている方向へ |

コントローラーと手は、デバイスがトラッキングしている間ずっと存在します。それ以外の種類は**一時的**です。画面へのタッチやApple Vision Proでのピンチは、始まったときに入力ソースを追加し、終わったときにそれを削除します。エンジンには`'transient-pointer'`の定数がないため、`targetRayMode`を文字列と比較してください。

1つのデバイスが複数の種類を持つこともあります。Meta Questは、ユーザーがコントローラーを置いたり手に取ったりするのに合わせて、コントローラーとトラッキングされた手を切り替えます。Apple Vision Proでは、ユーザーの手は各ジョイントの位置を提供する`'tracked-pointer'`の入力ソースですが、セレクトは、視線とピンチのたびに追加される`'transient-pointer'`の入力ソースから届きます。

## 追加と削除 {#adding-and-removing}

`app.xr.input.inputSources`は、その時点の入力ソースのリストです。このリストは、ユーザーがコントローラーを手に取ったり置いたりしたとき、手が視界に入ったり外れたりしたとき、タッチが始まったり終わったりしたときに変わります。リストが変わると`app.xr.input`が`add`と`remove`を発火し、各入力ソースも、なくなるときに`remove`を発火します。

```javascript
app.xr.input.on('add', (inputSource) => {
    console.log(`Added a ${inputSource.targetRayMode} input source (${inputSource.handedness})`);

    inputSource.once('remove', () => {
        console.log(`Removed a ${inputSource.targetRayMode} input source (${inputSource.handedness})`);
    });
});
```

`add`は、セッションの開始前にリッスンしてください。セッションの開始時にある入力ソースは、セッションの開始と同時に追加されます。また、セッションが終了すると、残っている入力ソースごとに`remove`が発火します。セッションの途中で動き始めるコードは、まず`inputSources`にある入力ソースを処理し、その後は`add`をリッスンしてください。

モデルやレーザーなど、入力ソースに属するものは`add`ハンドラーで作成し、`remove`で破棄してください。削除された入力ソースは保持し続けないでください。再接続したコントローラーは、新しい`id`を持つ新しい入力ソースとして戻ってきます。

## レイ {#rays}

すべての入力ソースはレイを持ちます。`getOrigin()`と`getDirection()`は、[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)のトランスフォームを適用したワールド空間でレイを返します。そのため、レイは、リグがユーザーを移動させた先の位置からシーンを指します。ユーザーが何を指しているかを調べるには、レイをシーンに対してテストします。

```javascript
const ray = new Ray();

app.on('update', () => {
    for (const inputSource of app.xr.input.inputSources) {
        ray.set(inputSource.getOrigin(), inputSource.getDirection());

        // ボックスのメッシュのバウンディングボックスに対してレイをテストする
        if (box.render.meshInstances[0].aabb.intersectsRay(ray)) {
            console.log(`The ${inputSource.handedness} input source points at the box`);
        }
    }
});
```

原点と方向は入力ソースが使い回すベクトルなので、値を保持する必要がある場合はコピーしてください。[ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/#pointing)では、バウンディングボックスまたは物理演算を使って多数のオブジェクトの中から最も近いものを選び、レイをレーザーとして描画します。

## セレクトとスクイーズ {#select-and-squeeze}

すべての入力ソースは、**セレクト**という主要なアクションを持ちます。コントローラーと手には、物をつかむのによく使われる**スクイーズ**もあります。

| 入力ソース | セレクト | スクイーズ |
| --- | --- | --- |
| コントローラー | トリガーを引く | グリップボタンを握る |
| トラッキングされた手 | 親指と人差し指をつまみ合わせる | 握りこぶしを作る |
| 視線とピンチ | ピンチする | |
| 画面 | 画面にタッチする | |
| 視線 | ビューアーのボタンを押す | |

各アクションは、入力ソースと`app.xr.input`の両方で、3つのイベントを発火します。

| イベント | 発火するタイミング |
| --- | --- |
| `selectstart`, `squeezestart` | アクションが始まったとき |
| `select`, `squeeze` | アクションが完了したとき（終わる直前） |
| `selectend`, `squeezeend` | アクションが終わったとき（完了したかどうかにかかわらず） |

`select`と`squeeze`は、完了したアクションに対してだけ発火します。例えばアクションを行っている手がヘッドセットの視界から外れたなどの理由でキャンセルされたアクションは、終了のイベントだけを発火します。マウスのクリックのように一度だけ起こるアクションには`select`を、狙いを定めるときのように、ユーザーが押さえている間続くアクションには`selectstart`と`selectend`を使用してください。

`app.xr.input`のハンドラーには、最初の引数として入力ソースが渡されます。一時的な入力ソースはアクションの間しか存在しないため、この形が適しています。

```javascript
// すべての入力ソースのすべてのセレクト
app.xr.input.on('select', (inputSource) => {
    console.log(`Selected with a ${inputSource.targetRayMode} input source`);
});

// 1つの入力ソースのスクイーズ
app.xr.input.on('add', (inputSource) => {
    inputSource.on('squeezestart', () => {
        console.log(`Started a squeeze (${inputSource.handedness})`);
    });
});
```

入力ソースのハンドラーにはブラウザーの[`XRInputSourceEvent`](https://developer.mozilla.org/docs/Web/API/XRInputSourceEvent)が渡され、`app.xr.input`のハンドラーには入力ソースの後にそれが渡されます。毎フレーム実行するコードのために、アクションが続いている間は入力ソースの`selecting`または`squeezing`プロパティが`true`になります。

手のピンチは、ブラウザーがセレクトとして報告します。スクイーズはエンジンが追加するもので、4本の指が曲がって握りこぶしになると、エンジンがその手のスクイーズのイベントを発火します。

## 利き手 {#handedness}

`handedness`は、入力ソースを持っている手、または入力ソースそのものである手が、左右どちらかを示します。値は`'left'`（`XRHAND_LEFT`）、`'right'`（`XRHAND_RIGHT`）、または画面へのタッチや視線のように手に持たないものの場合は`'none'`（`XRHAND_NONE`）です。これを使って、それぞれの手に別の役割を与えます。例えばエンジンの`XrNavigation`スクリプトは、左のサムスティックでユーザーを移動させ、右のサムスティックで向きを変えます。右利きの人ばかりではないため、精度が必要なアクションについては、ユーザーが左右の手を入れ替えられるようにしてください。

## プロファイル {#profiles}

`profiles`は、[WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/registry)レジストリにおける入力ソースのプロファイル名を、最も具体的なものから最も汎用的なものの順に並べたものです。Meta Quest 3のコントローラーは、次のプロファイルを報告します。

```none
meta-quest-touch-plus, oculus-touch-v3, oculus-touch, generic-trigger-squeeze-thumbstick
```

プロファイルは入力ソースのボタンとサムスティックを記述しており、レジストリのアセットにはプロファイルごとの3Dモデルが含まれています。エンジンの`XrControllers`スクリプトは、これらを使って[各コントローラーのモデル](/user-manual/xr/controllers/#controller-models)を描画します。自分のコードでプロファイルを使って、ユーザーが手に持っているコントローラーに合わせた操作説明を表示することもできます。

```javascript
app.xr.input.on('add', (inputSource) => {
    // 初代Touchコントローラー以降の、Meta Questの右コントローラー
    if (inputSource.handedness === XRHAND_RIGHT && inputSource.profiles.includes('oculus-touch')) {
        console.log('Press A to jump');
    }
});
```

新しいデバイスは新しいプロファイル名を持ちますが、自身のプロファイルの後に、古いプロファイルや汎用的なプロファイルも並べます。上の例のように、想定したプロファイルをリストの先頭だけでなくリスト全体から探し、見つからない場合は汎用的な説明を表示してください。

## 入力とユーザーインターフェース {#input-and-the-user-interface}

入力ソースのレイは、マウスと同じように[UIエレメント](/user-manual/user-interface/xr/)を指します。入力が有効なエレメントの上にレイが乗るとエレメントが`selectenter`を発火し、その上でセレクトするとエレメントがクリックされます。そのため、ボタンとその`click`リスナーは変更なしで動作します。各入力ソースの`elementEntity`は、その入力ソースが指しているエレメントのエンティティで、指していなければ`null`です。`elementInput`を`false`に設定すると、その入力ソースはインターフェースに作用しなくなります。[XRのUI](/user-manual/user-interface/xr/#pointing-and-selecting)を参照してください。

## 関連情報 {#see-also}

- [コントローラー](/user-manual/xr/controllers/) - グリップポーズ、モデル、ボタン、サムスティック、ハプティクス
- [ハンドトラッキング](/user-manual/xr/hand-tracking/) - トラッキングされた手のジョイントとジェスチャ
- [ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/) - オブジェクトを指して選ぶ、つかむ、投げる操作
- [XrInputSource](https://api.playcanvas.com/engine/classes/XrInputSource.html)と[XrInput](https://api.playcanvas.com/engine/classes/XrInput.html) - APIリファレンス

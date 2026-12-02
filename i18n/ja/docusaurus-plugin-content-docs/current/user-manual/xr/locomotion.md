---
title: ロコモーション
description: "PlayCanvasのXRシーンでユーザーを移動させる方法: カメラリグを自分で動かすテレポートと回転、テレポートやサムスティックでの移動、スナップターン、スムーズターンを行うXrNavigationスクリプト、物理のジオメトリへのテレポートの着地、メニュー操作中のテレポートの防止、快適な移動。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

XRでは、ユーザーが部屋の中を歩くと、ヘッドセットがそれに合わせてカメラを動かします。部屋の広さを超えてユーザーを移動させるには、カメラの親である[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)を動かします。ヘッドセットはリグの中でカメラを動かし、リグはカメラ、コントローラー、手をまとめてシーンの中で運びます。

このページでは、リグを自分で動かす方法と、ユーザーがコントローラーや手でテレポート、移動、回転できるようにするエンジンの`XrNavigation`スクリプトについて説明します。

<video autoPlay muted loop controls playsInline src="/video/xr-locomotion.mp4" style={{width: '100%', height: 'auto'}} />

## リグの移動 {#moving-the-rig}

ユーザーを移動させるにはリグを移動し、ユーザーの向きを変えるにはリグを垂直軸を中心に回転させます。ユーザーは部屋の中を動き回るため、ユーザーの頭がリグの原点の真上にあることはめったにありません。そのため、次のようにします。

- **ユーザーをある地点にテレポートさせる。** リグの原点ではなくユーザーの頭がその地点の真上に来るように、リグを移動します。
- **ユーザーの向きを変える。** ユーザーがその場で向きを変えられるように、リグの原点ではなくユーザーの頭を中心にリグを回転させます。

```javascript
// ユーザーの頭が床の上のある地点の真上に来るように、ユーザーを移動する
const teleportTo = (point) => {
    const head = camera.getPosition();
    const origin = rig.getPosition();
    rig.setPosition(point.x - (head.x - origin.x), point.y, point.z - (head.z - origin.z));
};

// ユーザーの頭を中心に、度単位の角度だけユーザーの向きを変える
const headBefore = new Vec3();
const turn = (degrees) => {
    headBefore.copy(camera.getPosition());
    rig.rotate(0, degrees, 0);
    rig.translate(headBefore.sub(camera.getPosition()));
};
```

これらのコードは、リグの原点が床にある`local-floor`の[参照空間](/user-manual/xr/sessions/#reference-spaces)と、親がなくスケールもかかっていないリグを前提としています。

セッションの開始時にユーザーを特定の場所に置くには、セッションの開始前にカメラをその場所に配置します。[`XrSession`](/user-manual/xr/sessions/#with-the-xrsession-script)スクリプトは、リグをカメラの真下の地面に移動し、カメラと同じ方向に向けます。

## XrNavigationスクリプト {#the-xrnavigation-script}

`XrNavigation`スクリプトは複数の移動方法を同時に提供するため、ユーザーは自分が快適に感じる方法を選べます。

| 入力 | 動作 |
| --- | --- |
| セレクト（トリガーまたはピンチ）を続けたまま狙いを定め、離す | テレポートします。狙いを定めている間は、着地する場所が弧で示されます。着地できない場所では弧が赤くなります |
| 左のサムスティック | ユーザーが向いている方向を基準に、滑らかに移動します |
| 右のサムスティックの左右 | 倒すたびに45°ずつ、または滑らかに向きを変えます |
| 右のサムスティックの前後 | 倒すたびに0.5メートル上昇または下降します。右のグリップを握っている間は2メートルずつです |

手にはサムスティックがないため、手で操作する場合、ユーザーはピンチでテレポートします。スクリプトは、Meta Questでシステムメニューを開くためのピンチを無視します。

セッションの開始前に、スクリプトをリグに追加します。

<Tabs groupId="workflow" defaultValue="engine">
<TabItem value="engine" label="Engine">

```javascript
import { XrNavigation } from 'playcanvas/scripts/esm/xr/xr-navigation.mjs';

rig.script.create(XrNavigation, {
    properties: {
        turnMode: 'smooth',
        enableSnapVertical: false
    }
});
```

</TabItem>
<TabItem value="editor" label="Editor">

1. [エンジンのリポジトリ](https://github.com/playcanvas/engine/tree/main/scripts/esm/xr)の`scripts/esm/xr`フォルダーにある`xr-navigation.mjs`を、スクリプトアセットとしてプロジェクトに追加します。
2. リグを選択し、そのScriptコンポーネントに**xrNavigation**を追加します。
3. インスペクターでスクリプトの属性を設定します。

</TabItem>
<TabItem value="react" label="React">

```jsx
import { Entity } from '@playcanvas/react';
import { Script } from '@playcanvas/react/components';
import { XrNavigation } from 'playcanvas/scripts/esm/xr/xr-navigation.mjs';

export function Rig({ children }) {
  return (
    <Entity name="rig">
      {children}
      <Script script={XrNavigation} turnMode="smooth" enableSnapVertical={false} />
    </Entity>
  );
}
```

</TabItem>
<TabItem value="web-components" label="Web Components">

`<pc-app>`の中の`<pc-asset>`でスクリプトを宣言します。

```html
<pc-asset src="https://cdn.jsdelivr.net/npm/playcanvas@latest/scripts/esm/xr/xr-navigation.mjs"></pc-asset>

<pc-entity name="rig">
    <!-- カメラ ... -->
    <pc-script>
        <pc-script-instance name="xrNavigation" turn-mode="smooth" enable-snap-vertical="false"></pc-script-instance>
    </pc-script>
</pc-entity>
```

</TabItem>
</Tabs>

スクリプトはカメラを基準にユーザーを移動させるため、カメラはリグの子である必要があります。主な属性は次のとおりです。

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `enableTeleport` | `true` | セレクトでテレポートします |
| `enableMove` | `true` | 左のサムスティックで移動し、右のサムスティックで向きを変えます |
| `movementSpeed` | 1.5 | サムスティックでの移動速度（メートル/秒） |
| `turnMode` | `'snap'` | 段階的に向きを変える`'snap'`、サムスティックを倒している間向きを変え続ける`'smooth'`、または`'none'` |
| `rotateSpeed` | 45 | スナップターン1回あたりの角度（度） |
| `smoothTurnSpeed` | 90 | スムーズターンの速度（度/秒） |
| `enableSnapVertical` | `true` | 右のサムスティックで上昇、下降します |
| `maxTeleportDistance` | 10 | テレポートできる最大距離（メートル） |
| `groundHeight` | 0 | テレポートの着地先となる平らな地面の高さ |
| `teleportArcSpeed` | 8 | 弧を投げ出す速度。速いほど弧が遠くまで届きます |
| `validTeleportColor`, `invalidTeleportColor` | 淡い青、赤 | ユーザーが着地できる場所とできない場所での弧の色 |

その他の属性では、上下に移動する1回あたりの高さ、サムスティックのしきい値、弧の幅、細かさ、着地点のリングを設定します。

### 自分のジオメトリへの着地 {#landing-on-your-geometry}

デフォルトでは、テレポートは`groundHeight`の高さにある平らな面に着地します。起伏のある地面、段差、足場に着地させるには、スクリプトの`castRay`関数を設定します。スクリプトは弧の各セグメントについて、手元から外側へ順に、ワールド空間での始点と終点を渡してこの関数を呼び出します。弧は、関数が最初に返した点に着地します。[物理演算](/user-manual/physics/)を使う場合は、各セグメントで物理ワールドに対してレイキャストを行います。

```javascript
const navigation = rig.script.xrNavigation;
const from = new Vec3();
const lastEnd = new Vec3();
let blocked = false;

navigation.castRay = (start, end) => {
    // 各セグメントは前のセグメントの終点から始まるため、そうでないセグメントは新しい弧の始まりである
    if (!start.equals(lastEnd)) blocked = false;
    lastEnd.copy(end);
    if (blocked) return null;

    // 面の上から始まるレイはその面を検出できないことがあるため、セグメントの5 cm手前からキャストする
    from.sub2(start, end).normalize().mulScalar(0.05).add(start);
    const result = app.systems.rigidbody.raycastFirst(from, end);
    if (!result) return null;

    // 床や段差など、上を向いた面に着地する
    if (result.normal.y > 0.7) return result.point;

    // 壁など、それ以外のものは弧を止める
    blocked = true;
    return null;
};
```

`castRay`は平らな面の代わりになります。この関数が`null`を返すと弧は次のセグメントに進むため、壁に当たった弧はそのまま壁を通り抜け、壁の向こうに着地してしまいます。上の関数が、弧が壁に当たったことを記憶し、弧の残りの部分では`null`を返すのはそのためです。特定の面にだけ着地できるようにするには、コリジョングループやタグで[レイキャストを絞り込みます](/user-manual/physics/ray-casting/)。`castRay`は関数であり、スクリプトの属性にはできないため、エディター、React、Web Componentsでもコードから設定してください。

コードが自分でリグを別の床の上に移動したときは、スクリプトの`currentGroundHeight`をその床の高さに設定してください。テレポートしても、ユーザーが立っている床からの高さは維持されます。

### テレポートとメニュー {#teleporting-and-menus}

スクリプトは、弧が着地可能な地面にある状態でセレクトが終わると、必ずテレポートします。ボタンやメニュー項目をクリックするセレクトも例外ではないため、ユーザーがインターフェースを操作している間はテレポートをオフにします。

```javascript
const navigation = rig.script.xrNavigation;
let menuOpen = false;

// XrMenuは、メニューが開いたときと閉じたときにこのイベントを発火する
app.on('xr:menu:active', (active) => {
    menuOpen = active;
});

app.on('update', () => {
    // メニューが開いている間や、レイがエレメントを指している間はテレポートしない
    const pointingAtUi = app.xr.input.inputSources.some((inputSource) => inputSource.elementEntity);
    navigation.enableTeleport = !menuOpen && !pointingAtUi;
});
```

`elementEntity`は、入力ソースが指しているエレメントのエンティティで、指していなければ`null`です。[XRのUI](/user-manual/user-interface/xr/#pointing-and-selecting)を参照してください。

## ワールドの移動 {#moving-the-world}

ユーザーをシーンの中で移動させる代わりに、ユーザーがシーンを動かせるようにすることもできます。[`XrManipulation`](/user-manual/xr/pointing-and-grabbing/#grabbing-the-world)スクリプトを使うと、ユーザーは両手でシーンをつかんで移動、回転、拡大縮小できます。これは、あらゆる方向から眺めるモデルや地図に適しています。

## 快適性 {#comfort}

体は静止しているように感じるのに、目には自分が動いているように見えると、気分が悪くなるユーザーもいます。次のガイドラインに従うと、ほとんどの人にとって快適な移動になります。

- **テレポートとスナップターンを優先する。** 移動の過程を見せないため、ほぼすべての人に適しています。滑らかな移動やスムーズターンは、それを好むユーザー向けのオプションとして提供してください。`XrNavigation`は、`enableMove`が`false`でない限り左のサムスティックで滑らかに移動し、`turnMode`が`'smooth'`の場合にだけスムーズターンを行います。
- **ユーザーが求めたときだけ移動する。** ユーザーに何かを見せるためなどに、アプリケーションの判断でリグを移動したり回転したりしないでください。どうしても必要な場合は、ビューを黒にフェードアウトしてから移動し、フェードインして戻します。
- **速度を一定に保つ。** 速度そのものよりも、速度の変化の方が不快に感じられます。滑らかな移動は、デフォルトの毎秒1.5メートルのような適度な速度で、加減速をせずにすぐに開始、停止してください。
- **地平線を傾けない。** リグは垂直軸を中心にだけ回転させ、ロールやピッチの回転は決して加えないでください。
- **フレームレートを維持する。** フレーム落ちは、どのような移動でも不快感を強めます。[パフォーマンス](/user-manual/xr/optimizing-webxr/)を参照してください。

## 関連情報 {#see-also}

- [セッション](/user-manual/xr/sessions/#the-camera-and-its-rig) - カメラリグと参照空間
- [ポインティングとグラブ](/user-manual/xr/pointing-and-grabbing/) - オブジェクトのグラブと、シーンのグラブ
- [コントローラー](/user-manual/xr/controllers/#buttons-and-thumbsticks) - サムスティックを自分で読み取る方法
- [XRのUI](/user-manual/user-interface/xr/) - テレポートと併用するメニューとパネル

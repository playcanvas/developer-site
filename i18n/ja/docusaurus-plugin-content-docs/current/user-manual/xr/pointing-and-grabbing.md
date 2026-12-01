---
title: ポインティングとグラブ
description: "PlayCanvasのXRでオブジェクトを操作する方法として、コントローラーや手が指しているものをバウンディングボックスや物理演算のレイキャストで特定する方法、レーザーの描画、オブジェクトのグラブと持ち運び、物理演算を使って投げる方法、指先でボタンを押す方法、XrManipulationスクリプトでユーザーが両手を使ってシーンを移動、回転、拡大縮小できるようにする方法を説明します。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

XRでのインタラクションの多くは、いくつかの動作に集約されます。何かを指してセレクトする、手を伸ばしてグラブする、投げる、指で押す、といった動作です。このページでは、入力ソースの[レイ、アクション、ポーズ](/user-manual/xr/input-sources/)から、それぞれの動作を組み立てます。コードはVRとARのどちらでも、コントローラーでもトラッキングされた手でも機能します。

<video autoPlay muted loop controls playsInline src="/video/xr-pointing-and-grabbing.mp4" style={{width: '100%', height: 'auto'}} />

<EngineExample id="xr/xr-picking" title="XR Picking" />

## ポインティング {#pointing}

ユーザーが何を指しているかを調べるには、入力ソースのレイを、ユーザーが操作できるオブジェクトに対してテストします。一般的な方法は2つあります。オブジェクトのバウンディングボックスに対してテストする方法と、物理演算を使ってコリジョン形状に対してテストする方法です。

### バウンディングボックスを使う {#with-bounding-boxes}

オブジェクトが少なければ、各オブジェクトのメッシュのバウンディングボックスに対してレイをテストします。次の関数は、入力ソースが指しているオブジェクトのうち、最も近いものを見つけます。

```javascript
const ray = new Ray();
const point = new Vec3();

// 入力ソースが指しているエンティティのうち、最も近いもの。なければnull
// レイが当たった点はhitPointにコピーされる
const pick = (inputSource, entities, hitPoint) => {
    ray.set(inputSource.getOrigin(), inputSource.getDirection());

    let closest = null;
    let closestDistance = Infinity;
    for (const entity of entities) {
        for (const meshInstance of entity.render.meshInstances) {
            if (meshInstance.aabb.intersectsRay(ray, point)) {
                const distance = point.distance(ray.origin);
                if (distance < closestDistance) {
                    closest = entity;
                    closestDistance = distance;
                    hitPoint.copy(point);
                }
            }
        }
    }
    return closest;
};
```

バウンディングボックスはワールドの軸に揃っているため、回転したオブジェクトや丸いオブジェクトよりも大きくなります。そのため、オブジェクトがない場所でレイがボックスに当たることがあります。より正確にピッキングしたい場合や、オブジェクトが多い場合は、物理演算を使用してください。

### 物理演算を使う {#with-physics}

アプリケーションで[物理演算](/user-manual/physics/)を使っている場合は、レイを物理ワールドにキャストします。レイはエンティティのコリジョン形状に対してテストされます。コリジョン形状は、メッシュにぴったり沿わせることができます。

```javascript
const end = new Vec3();

// 入力ソースが10メートル以内で指しているものの、物理演算のレイキャストの結果。なければnull
const pickWithPhysics = (inputSource) => {
    const origin = inputSource.getOrigin();
    end.copy(inputSource.getDirection()).mulScalar(10).add(origin);
    return app.systems.rigidbody.raycastFirst(origin, end);
};
```

結果には、レイが当たった`entity`と、当たった位置の`point`と`normal`が含まれます。レイが当たる対象を絞り込む方法については、[レイキャスティング](/user-manual/physics/ray-casting/)を参照してください。

## セレクト {#selecting}

ユーザーが指しているものに対して何かを行うには、ユーザーがセレクトしたときにピッキングします。

```javascript
const hitPoint = new Vec3();

app.xr.input.on('select', (inputSource) => {
    const target = pick(inputSource, targets, hitPoint);
    if (target) {
        console.log(`Selected ${target.name}`);
    }
});
```

`select`は、ユーザーがトリガーを離したりピンチを開いたりして、セレクトが完了したときに発火します。これは、スマートフォンの画面のタッチや、Apple Vision Proの視線とピンチを含め、あらゆる入力ソースで機能します。

## レイの表示 {#showing-the-ray}

レイが見えると、ユーザーは自分がどこを指しているかがわかります。レイのターゲットをハイライトすると、セレクトが何に当たるかもわかります。次のコードは、各コントローラーと手から、指しているものまで、または2メートル先まで線を描画します。何かを指している間、線は黄色になります。

```javascript
const lineEnd = new Vec3();

app.on('update', () => {
    for (const inputSource of app.xr.input.inputSources) {
        // タッチや視線とピンチは一瞬なので、レイは不要
        if (inputSource.targetRayMode !== XRTARGETRAY_POINTER) continue;

        const target = pick(inputSource, targets, lineEnd);
        if (!target) {
            lineEnd.copy(inputSource.getDirection()).mulScalar(2).add(inputSource.getOrigin());
        }
        app.drawLine(inputSource.getOrigin(), lineEnd, target ? Color.YELLOW : Color.WHITE);
    }
});
```

`app.drawLine()`は、幅1ピクセルの線を1フレームだけ描画します。もっと見やすいレーザーにするには、細長いボックスや独自のメッシュを描画し、同じように伸ばします。ターゲット自体をハイライトするには、レイが当たっている間、そのマテリアルを変更します。

## グラブ {#grabbing}

オブジェクトをグラブするには、スクイーズが始まったときに手に対するオブジェクトの位置を記憶し、スクイーズが終わるまでその位置に保ちます。コントローラーは[グリップポーズ](/user-manual/xr/controllers/#the-grip-pose)でものを持ちます。手にはグリップポーズがないため、次のコードでは代わりに手首を使います。

```javascript
const held = new Map(); // 入力ソースごとのグラブ: { entity, offset }
const hold = new Mat4();
const world = new Mat4();
const position = new Vec3();
const rotation = new Quat();

// 入力ソースがものを持つ位置（ワールドトランスフォーム）。コントローラーではグリップ、手では手首
const getHoldTransform = (inputSource, result) => {
    if (inputSource.grip) {
        return result.setTRS(inputSource.getPosition(), inputSource.getRotation(), Vec3.ONE);
    }
    const wrist = inputSource.hand?.wrist;
    return wrist ? result.setTRS(wrist.getPosition(), wrist.getRotation(), Vec3.ONE) : null;
};

// ある点から15 cm以内にある、グラブできる最も近いオブジェクト。なければnull
const findGrabbable = (point) => {
    let closest = null;
    let closestDistance = 0.15;
    for (const entity of grabbables) {
        const distance = entity.getPosition().distance(point);
        if (distance < closestDistance) {
            closest = entity;
            closestDistance = distance;
        }
    }
    return closest;
};

app.xr.input.on('squeezestart', (inputSource) => {
    if (!getHoldTransform(inputSource, hold)) return;
    const entity = findGrabbable(hold.getTranslation(position));
    if (!entity) return;

    // 手に対するオブジェクトの位置を記憶する
    const offset = new Mat4().mul2(hold.invert(), entity.getWorldTransform());
    held.set(inputSource, { entity, offset });
});

const release = (inputSource) => {
    held.delete(inputSource);
};
app.xr.input.on('squeezeend', release);
app.xr.input.on('remove', release);

app.on('update', () => {
    // 持っている各オブジェクトを、手の中の元の位置に保つ
    for (const [inputSource, { entity, offset }] of held) {
        if (!getHoldTransform(inputSource, hold)) continue;
        world.mul2(hold, offset);
        entity.setPosition(world.getTranslation(position));
        entity.setRotation(rotation.setFromMat4(world));
    }
});
```

ユーザーがコントローラーを置いたときなど、入力ソースは何かを持ったまま削除されることがあります。そのため、このコードは`remove`でも持っているものを離します。持っているオブジェクトは、リグがどこへ移動しても手に追従するため、ユーザーは移動しながらものを運べます。離れた位置からグラブするには、手の近くでオブジェクトを探す代わりに、[レイ](#pointing)でオブジェクトをピッキングします。

## 投げる {#throwing}

ユーザーが手を離したときに落下して跳ね返るオブジェクトには、Dynamicな[リジッドボディ](/user-manual/physics/rigid-bodies/)が必要です。物理演算はDynamicなボディを動かし、そのエンティティのトランスフォームを上書きします。そのため、持っている間はボディをKinematicにします。Kinematicなボディはエンティティに従って動き、Dynamicなボディを押しのけます。ユーザーが手を離したら、それまで動いていた速度を与えて、ボディをDynamicに戻します。

コントローラーは[速度](/user-manual/xr/controllers/#velocity)を報告しますが、手は報告しません。また、コントローラーの速度にはリグの動きが含まれません。そこで代わりに、持っているオブジェクトの速度を測ります。この方法は、コントローラーと手のどちらでも機能します。次のハンドラーは、[グラブ](#grabbing)の`squeezestart`、`squeezeend`、`remove`、`update`のハンドラーを置き換え、それ以外の関数はそのまま使います。

```javascript
app.xr.input.on('squeezestart', (inputSource) => {
    if (!getHoldTransform(inputSource, hold)) return;
    const entity = findGrabbable(hold.getTranslation(position));
    if (!entity) return;

    const offset = new Mat4().mul2(hold.invert(), entity.getWorldTransform());
    held.set(inputSource, { entity, offset, last: entity.getPosition().clone(), velocity: new Vec3() });

    // 持っている間は、物理演算がボディを動かさないようにする
    entity.rigidbody.type = BODYTYPE_KINEMATIC;
});

const step = new Vec3();

app.on('update', (dt) => {
    for (const [inputSource, grab] of held) {
        if (!getHoldTransform(inputSource, hold)) continue;
        world.mul2(hold, grab.offset);
        grab.entity.setPosition(world.getTranslation(position));
        grab.entity.setRotation(rotation.setFromMat4(world));

        // 直近の数フレームで平滑化した、オブジェクトの速度を測る
        if (dt > 0) {
            step.sub2(position, grab.last).divScalar(dt);
            grab.velocity.lerp(grab.velocity, step, 0.5);
        }
        grab.last.copy(position);
    }
});

// ユーザーが手を離したら、オブジェクトを投げる
const release = (inputSource) => {
    const grab = held.get(inputSource);
    if (!grab) return;
    held.delete(inputSource);

    const body = grab.entity.rigidbody;
    body.type = BODYTYPE_DYNAMIC;
    body.linearVelocity = grab.velocity;
};
app.xr.input.on('squeezeend', release);
app.xr.input.on('remove', release);
```

速度を数フレームにわたって平滑化すると、トラッキングのジッターがならされます。この速度はオブジェクト自体のものなので、リグの動きや、ユーザーが手を回したときのオブジェクトの動きも含まれます。

## 指先で押す {#pressing-with-a-fingertip}

手の届く範囲にあるボタンには、レイよりも指先のほうが直接的です。人差し指の先がボタンに近づいたら押し、さらに離れてから初めて離すようにします。こうすると、ボタンの近くで指が震えても、何度も押されることがありません。

```javascript
let pressed = false;

app.on('update', () => {
    // ボタンに最も近い人差し指の先から、ボタンまでの距離
    let distance = Infinity;
    for (const inputSource of app.xr.input.inputSources) {
        const tip = inputSource.hand?.getJointById('index-finger-tip');
        if (tip && inputSource.hand.tracking) {
            distance = Math.min(distance, tip.getPosition().distance(button.getPosition()));
        }
    }

    // ボタンの中心から2 cm以内で押し、4 cmより離れたら離す
    if (!pressed && distance < 0.02) {
        pressed = true;
        console.log('Pressed the button');
    } else if (pressed && distance > 0.04) {
        pressed = false;
    }
});
```

平らなボタンでは、代わりにボタンの法線に沿った距離を測り、指がボタンの面に押し込まれたときに押されるようにします。[`XrMenu`](/user-manual/user-interface/xr/#xr-menus)スクリプトのボタンは、レイだけでなく指先でも機能します。

## ワールドのグラブ {#grabbing-the-world}

エンジンの`XrManipulation`スクリプトを使うと、ユーザーは1つのオブジェクトではなく、シーン全体を移動、回転、拡大縮小できます。ユーザーは両方のグリップをスクイーズするか、両手で握りこぶしを作り、次の操作を行います。

- **両手を同じ方向に動かす。** シーンを任意の方向にドラッグします。
- **両手を互いの周りで回す。** シーンを垂直軸を中心に回転させます。
- **両手を離す、または近づける。** シーンを拡大または縮小します。

ユーザーがあらゆる方向から眺めるモデル、地図、ジオラマに適しています。スクリプトはターゲットのエンティティを移動、回転、拡大縮小するので、コンテンツはそのエンティティの下に置きます。リグは変更しないため、コントローラー、手、メニューは実際のサイズのままです。

<Tabs groupId="workflow" defaultValue="engine">
<TabItem value="engine" label="Engine">

```javascript
import { XrManipulation } from 'playcanvas/scripts/esm/xr/xr-manipulation.mjs';

// 操作するコンテンツを、専用のエンティティの下に置く
const world = new Entity('world');
world.addChild(model);
app.root.addChild(world);

rig.script.create(XrManipulation, {
    properties: {
        target: world,
        minScale: 0.5,
        maxScale: 4
    }
});
```

</TabItem>
<TabItem value="editor" label="Editor">

1. [エンジンのリポジトリ](https://github.com/playcanvas/engine/tree/main/scripts/esm/xr)の`scripts/esm/xr`フォルダーにある`xr-manipulation.mjs`を、スクリプトアセットとしてプロジェクトに追加します。
2. 操作するコンテンツを、`World`などの専用のエンティティの下に置きます。
3. リグを選択し、そのScriptコンポーネントに**xrManipulation**を追加します。
4. `World`エンティティをHierarchyからスクリプトの**Target**属性にドラッグし、その他の属性を設定します。

</TabItem>
<TabItem value="react" label="React">

ターゲットはエンティティで、`<Entity>`はそのエンティティを`ref`に渡します。

```jsx
import { useState } from 'react';
import { Entity } from '@playcanvas/react';
import { Script } from '@playcanvas/react/components';
import { XrManipulation } from 'playcanvas/scripts/esm/xr/xr-manipulation.mjs';

export function ManipulatedScene({ children }) {
  const [world, setWorld] = useState(null);

  return (
    <>
      <Entity name="world" ref={setWorld}>
        {children}
      </Entity>
      <Entity name="rig">
        {/* カメラと、リグの他のスクリプト ... */}
        {world && <Script script={XrManipulation} target={world} minScale={0.5} maxScale={4} />}
      </Entity>
    </>
  );
}
```

</TabItem>
<TabItem value="web-components" label="Web Components">

スクリプトを`<pc-app>`の中の`<pc-asset>`で宣言し、ターゲットのエンティティを名前で参照します。

```html
<pc-asset src="https://cdn.jsdelivr.net/npm/playcanvas@latest/scripts/esm/xr/xr-manipulation.mjs"></pc-asset>

<pc-entity name="world">
    <!-- 操作するコンテンツ ... -->
</pc-entity>
<pc-entity name="rig">
    <!-- カメラ ... -->
    <pc-script>
        <pc-script-instance name="xrManipulation" target="entity:world" min-scale="0.5" max-scale="4"></pc-script-instance>
    </pc-script>
</pc-entity>
```

</TabItem>
</Tabs>

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `target` | | 移動、回転、拡大縮小するエンティティ |
| `enableTranslate`, `enableRotate`, `enableScale` | `true` | 3つの操作のうち、ユーザーが行えるもの |
| `minScale`, `maxScale` | 0.2, 5 | スクリプト開始時のターゲットのスケールに対する、最小と最大のスケール |
| `scalePivot` | `'feet'` | `'feet'`は、シーンを拡大縮小しても、ユーザーの足元にあるものを床の上に保ちます。ユーザーが中に立つシーン向けです。`'hands'`は、両手の間の点を中心に拡大縮小します。テーブルの上のモデル向けです |
| `scaleThreshold` | 0.15 | 拡大縮小が始まるまでに両手を離す、または近づける必要がある量。両手の間の距離に対する割合です |
| `resetEvent` | `'xr:manipulation:reset'` | ターゲットを開始時の状態に戻すアプリケーションイベント |

セッションが終了しても、ターゲットは新しいトランスフォームを保ちます。元に戻すには、メニュー項目などからリセットイベントを発火します。スクリプトは、グラブが始まると`true`、終わると`false`を渡して`xr:manipulation:active`を発火します。また、[`XrMenu`](/user-manual/user-interface/xr/#xr-menus)が開いている間はグラブを無視します。

テレポートの着地先は、シーンが動いてもその場に留まる平面です。ユーザーがシーンを上下に動かせる場合は、[ロコモーション](/user-manual/xr/locomotion/#landing-on-your-geometry)を参照してください。ターゲットの下にはリジッドボディを置かないでください。プリミティブのコリジョン形状はターゲットのスケールを無視し、メッシュのコリジョン形状はスケールが変わるたびに再構築されます。

## 関連情報 {#see-also}

- [入力ソース](/user-manual/xr/input-sources/) - レイと、セレクトとスクイーズのアクション
- [コントローラー](/user-manual/xr/controllers/) - グリップポーズと速度
- [ハンドトラッキング](/user-manual/xr/hand-tracking/) - トラッキングされた手のジョイント
- [レイキャスティング](/user-manual/physics/ray-casting/) - 物理ワールドへのレイのキャスト
- [XRのUI](/user-manual/user-interface/xr/) - UIエレメントのポインティングとセレクト

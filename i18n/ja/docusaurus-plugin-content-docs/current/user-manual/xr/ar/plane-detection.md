---
title: 平面検出
description: "PlayCanvasのAR平面検出：デバイスが見つけた床、壁、テーブルなどの平らな面とその輪郭、向き、ラベル、平面の描画、特定の種類の面へのコンテンツの配置、変化への追従について説明します。"
---

平面検出は、デバイスが部屋の中で見つけた平らな面を提供します。床、壁、天井、テーブル、ドア、窓などです。各平面には輪郭と向きがあり、ほとんどのデバイスでは、それが何であるかを示すラベルもあります。平面を使うと、テーブルのような特定の種類の面にコンテンツを置いたり、デバイスが見つけたものをユーザーに示したりできます。

![ARで見たキッチン。デバイスが見つけた平面がラベル付きで重ねて描画されている。床は青、壁はオレンジ、カウンター、アイランド、ダイニングテーブルはテーブルとして緑、天井と窓はグレー](/img/user-manual/xr/ar/plane-detection/planes.webp)

<EngineExample id="xr/ar-plane-detection" title="AR Plane Detection" />

## 平面検出のリクエスト {#requesting-plane-detection}

ARセッションを開始するときに、平面検出をリクエストします。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    planeDetection: true
});

app.xr.on('start', () => {
    if (!app.xr.planeDetection.available) {
        console.log('This session has no plane detection');
    }
});
```

`app.xr.planeDetection.supported`は、ブラウザーが平面検出を実装している場合に`true`になります。`available`は、平面検出のあるセッションが開始すると`true`になり、そのとき`app.xr.planeDetection`が`available`を発火します。これは`startXr()`のコールバックではなく、`app.xr`の`start`ハンドラーで確認してください。このコールバックは、機能がセットアップされる直前に呼ばれるためです。

平面がどこから得られるかは、デバイスによって異なります。Meta Questは、ユーザーがヘッドセットのスペース設定で登録した部屋を報告するため、セッションの開始時点で平面がそろっています。スマートフォンは、ユーザーが端末を動かしている間にカメラ画像から平面を見つけるため、平面は最初の数秒間で現れます。ユーザーが部屋を設定していない場合は、`app.xr.initiateRoomCapture()`を使うと、部屋のセットアップ機能を持つデバイスで、そのセットアップを開始するようデバイスに求めることができます。

```javascript
app.xr.initiateRoomCapture((err) => {
    if (err) {
        console.log(`Room setup is unavailable: ${err.message}`);
    }
});
```

## 平面 {#planes}

`app.xr.planeDetection.planes`は、デバイスが報告する平面のリストです。`app.xr.planeDetection`は新しい平面ごとに`add`を、なくなった平面ごとに`remove`を発火し、各平面自体も`remove`を発火します。

```javascript
app.xr.planeDetection.on('add', (plane) => {
    console.log(`Found a ${plane.orientation ?? 'sloping'} plane: ${plane.label || 'unlabeled'}`);

    plane.once('remove', () => {
        console.log(`Lost a plane: ${plane.label || 'unlabeled'}`);
    });
});
```

各平面は[`XrPlane`](https://api.playcanvas.com/engine/classes/XrPlane.html)です。

| プロパティまたはメソッド | 説明 |
| --- | --- |
| `getPosition()`, `getRotation()` | [トラッキング空間](/user-manual/xr/sessions/#tracking-space)での平面のポーズ。ローカルのY軸が平面の法線 |
| `points` | 平面の輪郭。平面のローカル空間における多角形の角を、順番に並べたもの。各点は`x`、`y`、`z`を持ち、`y`は常に0 |
| `orientation` | `'horizontal'`、`'vertical'`、または傾いている平面やデバイスが分類できない平面では`null` |
| `label` | `'floor'`、`'wall'`、`'ceiling'`、`'table'`、`'door'`、`'window'`など、平面が何であるか。または空の文字列 |
| `id` | セッションの実行中、平面を識別する数値 |

ラベルは[WebXRのセマンティックラベル](https://github.com/immersive-web/semantic-labels)のレジストリに基づきますが、デバイスがそれ以外のラベルを報告することもあります。知らないラベルは、空のラベルと同じように扱ってください。セッションが終了すると、すべての平面が削除されます。

## 平面の描画 {#drawing-planes}

面をユーザーに示すには、各平面に、その輪郭のメッシュを持つエンティティを用意します。平面のポーズはトラッキング空間のものなので、エンティティを[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)の子にして、ローカルの位置と回転を設定します。ポーズはイベントなしにどのフレームでも変わる可能性があるため、毎フレーム設定してください。

```javascript
// ラベルごとの色。それ以外のラベルはグレー
const colors = {
    floor: new Color(0.2, 0.5, 1),
    wall: new Color(1, 0.55, 0.15),
    table: new Color(0.2, 0.85, 0.4)
};

app.xr.planeDetection.on('add', (plane) => {
    const material = new StandardMaterial();
    material.useLighting = false;
    material.emissive = colors[plane.label] ?? new Color(0.7, 0.7, 0.7);
    material.opacity = 0.4;
    material.blendType = BLEND_NORMAL;
    material.cull = CULLFACE_NONE;
    material.update();

    // 最初の点から扇状に張った三角形で輪郭を塗りつぶす
    const mesh = new Mesh(app.graphicsDevice);
    mesh.clear(true, true);
    const build = () => {
        const positions = [];
        const indices = [];
        for (const point of plane.points) {
            positions.push(point.x, point.y, point.z);
        }
        for (let i = 1; i < plane.points.length - 1; i++) {
            indices.push(0, i, i + 1);
        }
        mesh.setPositions(positions);
        mesh.setIndices(indices);
        mesh.update();
    };
    build();
    plane.on('change', build);

    const entity = new Entity(plane.label || 'plane');
    entity.addComponent('render', {
        meshInstances: [new MeshInstance(mesh, material)]
    });
    rig.addChild(entity);

    const follow = app.on('update', () => {
        entity.setLocalPosition(plane.getPosition());
        entity.setLocalRotation(plane.getRotation());
    });

    plane.once('remove', () => {
        follow.off();
        entity.destroy();
        mesh.destroy();
        material.destroy();
    });
});
```

最初の点から扇状に三角形を張る方法で塗りつぶせるのは、凸型の輪郭です。点の順序と、それによって決まる各三角形の向きはデバイスによって異なる場合があるため、このマテリアルは各三角形の両面を描画します。

## 面へのコンテンツの配置 {#placing-content-on-a-surface}

ラベルを使うと、テーブルの上に花瓶、壁に絵画というように、コンテンツをふさわしい場所に置けます。次のコードは最初のテーブルを見つけ、その中央にオブジェクトを置きます。

```javascript
const table = app.xr.planeDetection.planes.find((plane) => plane.label === 'table');

if (table) {
    // 平面のローカル空間での、テーブルの輪郭の中央
    const min = new Vec3(Infinity, 0, Infinity);
    const max = new Vec3(-Infinity, 0, -Infinity);
    for (const point of table.points) {
        min.set(Math.min(min.x, point.x), 0, Math.min(min.z, point.z));
        max.set(Math.max(max.x, point.x), 0, Math.max(max.z, point.z));
    }
    const middle = new Vec3().add2(min, max).mulScalar(0.5);

    // 平面のローカル空間からトラッキング空間へ変換する
    const transform = new Mat4().setTRS(table.getPosition(), table.getRotation(), Vec3.ONE);
    transform.transformPoint(middle, middle);

    // vaseはリグの子なので、そのローカル位置はトラッキング空間での位置になる
    vase.setLocalPosition(middle);
}
```

平面の位置はデバイスが定めた中心で、必ずしも輪郭の中央とは限りません。このコードは花瓶の位置だけを設定するので、花瓶はまっすぐに立ったままです。壁に掛ける絵のように、水平でない平面にコンテンツを沿わせるには、回転も平面の回転から設定します。平面のローカルのY軸は、平面の法線です。

## 変化 {#changes}

デバイスは、部屋について多くを知るにつれて平面を改良していきます。平面は、輪郭、向き、ラベルが変わると`change`を発火し、ポーズはどのフレームでも変わる可能性があります。デバイスが平面を統合することもあり、その場合は一部の平面が削除され、別の平面が追加されます。そのため、描画したり配置したりするものは平面のオブジェクトに対応付け、上の描画コードのように`remove`で後片付けをしてください。

平面は平らで、デバイスが分類した面しかカバーしません。家具など、部屋にあるすべてのものの形状については、[メッシュ検出](/user-manual/xr/ar/mesh-detection/)を参照してください。

## 関連情報 {#see-also}

- [メッシュ検出](/user-manual/xr/ar/mesh-detection/) - 部屋とその家具の形状
- [ヒットテスト](/user-manual/xr/ar/hit-testing/) - ユーザーが指している面を見つける
- [WebXR: Plane Detection](/tutorials/webxr-plane-detection/) - エディターで検出した平面を描画するチュートリアル
- [XrPlaneDetection](https://api.playcanvas.com/engine/classes/XrPlaneDetection.html)と[XrPlane](https://api.playcanvas.com/engine/classes/XrPlane.html) - APIリファレンス

---
title: メッシュ検出
description: "PlayCanvasのARメッシュ検出：ラベル付きの部屋と家具の三角形メッシュ、その描画、現実の物体の後ろにある仮想オブジェクトの隠し方、物理演算による仮想オブジェクトと部屋の衝突について説明します。"
---

メッシュ検出は、部屋とその中にある物の形状を三角形メッシュとして提供します。[平面](/user-manual/xr/ar/plane-detection/)が平らな輪郭であるのに対して、メッシュは家具や壁など、デバイスがスキャンしたあらゆるものの形状に沿っています。そのため、仮想オブジェクトを現実のソファで跳ね返らせたり、現実のテーブルの後ろに隠したりできます。

<video autoPlay muted loop controls playsInline src="/video/xr-mesh-detection.mp4" style={{width: '100%', height: 'auto'}} />

<EngineExample id="xr/ar-mesh-detection" title="AR Mesh Detection" />

## メッシュ検出のリクエスト {#requesting-mesh-detection}

ARセッションを開始するときに、メッシュ検出をリクエストします。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    meshDetection: true
});

app.xr.on('start', () => {
    if (!app.xr.meshDetection.available) {
        console.log('This session has no mesh detection');
    }
});
```

`app.xr.meshDetection.supported`は、ブラウザーがメッシュ検出を実装している場合に`true`になります。`available`は、メッシュ検出のあるセッションが開始すると`true`になり、そのとき`app.xr.meshDetection`が`available`を発火します。メッシュ検出を提供するデバイスは多くありません。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。Meta Quest 3と3Sは、ユーザーが設定した部屋のメッシュを報告します。また、[平面検出](/user-manual/xr/ar/plane-detection/#requesting-plane-detection)で説明しているように、`app.xr.initiateRoomCapture()`を使うと部屋のセットアップの開始を求めることができます。

## メッシュ {#meshes}

`app.xr.meshDetection.meshes`は、デバイスが報告するメッシュのリストです。`app.xr.meshDetection`は新しいメッシュごとに`add`を、なくなったメッシュごとに`remove`を発火し、各メッシュ自体も`remove`を発火します。各メッシュは[`XrMesh`](https://api.playcanvas.com/engine/classes/XrMesh.html)です。

| プロパティまたはメソッド | 説明 |
| --- | --- |
| `getPosition()`, `getRotation()` | [トラッキング空間](/user-manual/xr/sessions/#tracking-space)でのメッシュのポーズ |
| `vertices` | 頂点の位置の`Float32Array`。メッシュのローカル空間で、頂点ごとに3つの数値 |
| `indices` | 三角形の`Uint32Array`。三角形ごとに3つのインデックス |
| `label` | `'table'`、`'couch'`、`'global mesh'`など、メッシュが何であるか。または空の文字列 |

Meta Questは、部屋全体のメッシュを`'global mesh'`というラベルで報告し、さらにユーザーが部屋のセットアップ中にマークした家具ごとにメッシュを報告します。メッシュは、頂点、インデックス、ラベルが変わると`change`を発火し、ポーズはイベントなしにどのフレームでも変わる可能性があります。セッションが終了すると、すべてのメッシュが削除されます。

## メッシュの描画 {#drawing-meshes}

各メッシュに、それを描画するエンティティを用意します。メッシュのポーズはトラッキング空間のものなので、エンティティを[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)の子にして、ローカルの位置と回転を毎フレーム設定します。

```javascript
app.xr.meshDetection.on('add', (xrMesh) => {
    const mesh = new Mesh(app.graphicsDevice);
    mesh.setPositions(xrMesh.vertices);
    mesh.setNormals(calculateNormals(xrMesh.vertices, xrMesh.indices));
    mesh.setIndices(xrMesh.indices);
    mesh.update();

    const material = new StandardMaterial();
    material.diffuse = new Color(0.3, 0.7, 1);
    material.opacity = 0.5;
    material.blendType = BLEND_NORMAL;
    material.update();

    const entity = new Entity(xrMesh.label || 'mesh');
    entity.addComponent('render', {
        meshInstances: [new MeshInstance(mesh, material)]
    });
    rig.addChild(entity);

    const follow = app.on('update', () => {
        entity.setLocalPosition(xrMesh.getPosition());
        entity.setLocalRotation(xrMesh.getRotation());
    });

    xrMesh.once('remove', () => {
        follow.off();
        entity.destroy();
        mesh.destroy();
        material.destroy();
    });
});
```

メッシュの形状の変化に追従するには、`mesh.clear(true, true)`で動的バッファーを持つ描画用のメッシュを作成し、`change`ハンドラーで位置、法線、インデックスを設定し直します。

## 現実の物体の後ろにオブジェクトを隠す {#hiding-objects-behind-real-ones}

現実のテーブルの後ろにある仮想オブジェクトは、テーブルに隠れる必要があります。そうしないと、テーブルの手前に浮いているように見えます。隠すには、深度バッファーには書き込むがカラーバッファーには書き込まないマテリアルで、部屋のメッシュを描画します。するとメッシュ自体は見えず、その向こうに現実世界が見えますが、メッシュの後ろにあるものは隠れます。

```javascript
// 深度だけを書き込み、カラーは書き込まないので、現実世界が透けて見える
const occluderMaterial = new StandardMaterial();
occluderMaterial.redWrite = false;
occluderMaterial.greenWrite = false;
occluderMaterial.blueWrite = false;
occluderMaterial.alphaWrite = false;
occluderMaterial.update();

app.xr.meshDetection.on('add', (xrMesh) => {
    const mesh = new Mesh(app.graphicsDevice);
    mesh.setPositions(xrMesh.vertices);
    // マテリアルはライティングを使うので、色を描かなくても法線が必要です
    mesh.setNormals(calculateNormals(xrMesh.vertices, xrMesh.indices));
    mesh.setIndices(xrMesh.indices);
    mesh.update();

    const meshInstance = new MeshInstance(mesh, occluderMaterial);
    // 他の不透明なオブジェクトより先に描画し、それらを描画する時点で深度が書き込まれているようにする
    meshInstance.drawBucket = 255;

    const occluder = new Entity('occluder');
    occluder.addComponent('render', { meshInstances: [meshInstance] });
    rig.addChild(occluder);

    const follow = app.on('update', () => {
        occluder.setLocalPosition(xrMesh.getPosition());
        occluder.setLocalRotation(xrMesh.getRotation());
    });

    xrMesh.once('remove', () => {
        follow.off();
        occluder.destroy();
        mesh.destroy();
    });
});
```

オクルーダーは、隠す対象のオブジェクトより先に描画する必要があります。そうしないと、オクルーダーが深度を書き込む時点で、それらのオブジェクトはすでに描画されています。Worldレイヤーの不透明なメッシュインスタンスは、`drawBucket`の順に255から0へ向かって描画され、デフォルトは127です。半透明のオブジェクトは不透明なオブジェクトの後に描画されるため、これらも隠れます。

部屋のメッシュは粗いため、隠れる部分の縁は現実の物体におおまかにしか沿いません。また、人など部屋のセットアップで捉えられなかったものは、何も隠しません。現実世界にピクセル単位で沿うオクルージョンが必要な場合は、デバイスが対応していれば[深度センシング](/user-manual/xr/ar/depth-sensing/)を使ってください。

## 物理演算 {#physics}

各メッシュに静的なリジッドボディとメッシュのコリジョン形状を持たせると、仮想オブジェクトが現実の部屋と衝突します。ボールは床で跳ね、テーブルの下へ転がっていきます。コリジョン形状用に、メッシュのモデルを作成します。

```javascript
app.xr.meshDetection.on('add', (xrMesh) => {
    const mesh = new Mesh(app.graphicsDevice);
    mesh.setPositions(xrMesh.vertices);
    mesh.setIndices(xrMesh.indices);
    mesh.update();

    const model = new Model();
    model.graph = new GraphNode();
    model.meshInstances = [new MeshInstance(mesh, new StandardMaterial(), model.graph)];

    const collider = new Entity('room collider');
    rig.addChild(collider);
    collider.setLocalPosition(xrMesh.getPosition());
    collider.setLocalRotation(xrMesh.getRotation());
    collider.addComponent('collision', { type: 'mesh', model });
    collider.addComponent('rigidbody', { type: 'static' });

    xrMesh.once('remove', () => {
        collider.destroy();
        mesh.destroy();
    });
});
```

部屋は動かないため、コライダーはメッシュが追加されたときに一度だけ、そのポーズを取ります。静的なリジッドボディは、後でエンティティが動いても作成された場所に留まります。そのため、この方法は、リグが同じ場所に留まるARセッションに適しています。ARセッションでは、通常リグは動きません。グローバルメッシュのような大きなメッシュからコリジョン形状を作るには少し時間がかかるため、変更のたびに作り直さず、一度だけ作成してください。[コリジョン形状](/user-manual/physics/collision-shapes/#mesh-colliders)と[物理演算](/user-manual/physics/)を参照してください。

## 関連情報 {#see-also}

- [平面検出](/user-manual/xr/ar/plane-detection/) - 平らな面とそのラベル
- [深度センシング](/user-manual/xr/ar/depth-sensing/) - 各ピクセルにおける現実世界までの距離
- [XrMeshDetection](https://api.playcanvas.com/engine/classes/XrMeshDetection.html)と[XrMesh](https://api.playcanvas.com/engine/classes/XrMesh.html) - APIリファレンス

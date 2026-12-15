---
title: アンカー
description: "PlayCanvasのWebXRアンカーについて、デバイスによる部屋の把握が進んでもコンテンツを現実世界の場所に固定しておく方法、ヒットテストの結果やポーズからのアンカーの作成、アンカーへの追従と破棄、セッション間でのアンカーの永続化を説明します。"
---

アンカーとは、デバイスがトラッキングし続ける現実世界の場所です。セッションが進むにつれて、デバイスは部屋についてより多くを把握し、物の位置の推定を修正していきます。そのため、固定の位置に置いたコンテンツは、置かれた現実の場所からずれていくことがあります。アンカーはこの修正に合わせて動いて元の場所に留まるため、アンカーに追従するコンテンツは、ユーザーが置いた場所に留まります。一部のデバイスでは、アンカーを次のセッションまで保持することもできます。

<EngineExample id="xr/ar-anchors-persistence" title="AR Anchors Persistence" />

## アンカーの要求 {#requesting-anchors}

ARセッションの開始時にアンカーを要求します。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    anchors: true
});

app.xr.on('start', () => {
    if (!app.xr.anchors.available) {
        console.log('This session has no anchors');
    }
});
```

`app.xr.anchors.supported`は、ブラウザーがアンカーを実装している場合に`true`になります。アンカーを利用できるセッションが開始すると、`available`が`true`になり、`app.xr.anchors`が`available`を発火します。

## アンカーの作成 {#creating-anchors}

アンカーを置くのに最適な場所は、[ヒットテスト](/user-manual/xr/ar/hit-testing/)が見つけた表面の上です。ヒットテストの結果からアンカーを作成すると、アンカーはその表面に取り付けられ、デバイスが表面の推定を改善するのに合わせて表面に追従します。ヒットテストの結果にアンカーを設定できるのはその結果が属するフレームの中だけなので、アンカーは結果のハンドラーの中で作成します。次の例では、セレクトのたびにその次の結果にアンカーを設定し、各アンカーの上に円錐を置きます。

```javascript
let anchorNext = false;
app.xr.input.on('select', () => {
    anchorNext = true;
});

// ヒットテストソースの結果のハンドラー（ビューアーからレイを飛ばすソースなど）
hitTestSource.on('result', (position, rotation, inputSource, hitTestResult) => {
    if (!anchorNext) return;
    anchorNext = false;

    app.xr.anchors.create(hitTestResult, (err, anchor) => {
        if (err) {
            console.error(`Failed to create an anchor: ${err.message}`);
            return;
        }
        followAnchor(anchor);
    });
});
```

`followAnchor()`は後で示します。アンカーは非同期に作成され、コールバックにはエラーか新しいアンカーが渡されます。`app.xr.anchors`も、新しいアンカーごとに`add`を発火します。

`app.xr.anchors.create(position, rotation, callback)`を使うと、ユーザーがオブジェクトをドラッグした先など、[トラッキング空間](/user-manual/xr/sessions/#tracking-space)の任意の位置と回転にアンカーを作成することもできます。検出された表面の上にないアンカーが元の場所にどこまで正確に留まれるかは、デバイスによる部屋のトラッキングの精度次第です。

:::note

エンジン2.24では、ヒットテストの結果から作成したアンカーや[復元](#persistence)したアンカーが2回追加されます。同じ場所にある2つの[`XrAnchor`](https://api.playcanvas.com/engine/classes/XrAnchor.html)オブジェクトについて`add`が発火し、アンカーの`uuid`を持つのは、コールバックに渡された方だけです。そのため、これらのアンカーには、`add`からではなく、このページのようにコールバックから追従してください。`create(position, rotation)`はその逆です。コールバックはアンカーの作成に失敗したときにしか呼び出されないため、新しいアンカーは`add`でしか通知されません。そのときには、ポーズはすでに設定されています。

:::

## アンカーへの追従 {#following-an-anchor}

アンカーの`getPosition()`と`getRotation()`はトラッキング空間でのポーズを返し、ポーズが変わるとアンカーは`change`を発火します。オブジェクトをアンカーの上に保つには、オブジェクトを[リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)の子にして、そのローカルの位置と回転を設定します。

```javascript
const followAnchor = (anchor) => {
    const cone = new Entity('cone');
    cone.addComponent('render', { type: 'cone' });
    cone.setLocalScale(0.1, 0.1, 0.1);
    // アンカーがポーズを得るまで非表示にする
    cone.enabled = false;
    rig.addChild(cone);

    anchor.on('change', () => {
        cone.setLocalPosition(anchor.getPosition());
        cone.setLocalRotation(anchor.getRotation());
        // アンカーのY軸に沿って、円錐をアンカーの上に立たせる
        cone.translateLocal(0, 0.05, 0);
        cone.enabled = true;
    });

    anchor.once('destroy', () => {
        cone.destroy();
    });
};
```

ヒットテストの結果から作成したアンカーや復元したアンカーは、作成された次のフレームで、最初の`change`とともにポーズを得ます。それまでは位置がトラッキング空間の原点になっているため、円錐はアンカーが変化するまで非表示にしています。

`app.xr.anchors.list`には、セッションのアンカーが列挙されます。`anchor.destroy()`はアンカーを削除し、その`destroy`イベントを発火します。デバイスがトラッキングできなくなったアンカーを失うこともあり、また、セッションが終了するとすべてのアンカーが破棄されます。そのため、上の例のように、アンカーに追従しているものは`destroy`ハンドラーの中で取り除いてください。

## 永続化 {#persistence}

Meta Questなど、永続化をサポートするデバイスでは、アンカーをセッションの終了後も残せます。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。`app.xr.anchors.persistence`は、ブラウザーが永続化をサポートしている場合に`true`になります。`anchor.persist()`はアンカーに識別子（UUID）を与え、後のセッションでその識別子からアンカーを復元できるようにします。

```javascript
anchor.persist((err, uuid) => {
    if (err) {
        console.error(`Failed to persist an anchor: ${err.message}`);
        return;
    }
    // 後のセッションで元に戻せるよう、アンカーに何を置いたかを記録する
    const saved = JSON.parse(localStorage.getItem('anchors') ?? '{}');
    saved[uuid] = 'cone';
    localStorage.setItem('anchors', JSON.stringify(saved));
});
```

デバイスは、サイトが永続化したアンカーの識別子を記憶します。セッション中は、`app.xr.anchors.uuids`にそれらの識別子が列挙され、`app.xr.anchors.restore()`で識別子からアンカーを再作成できます。

```javascript
app.xr.on('start', () => {
    // アンカーのないセッションや、永続化をサポートしないデバイスでは、uuidsはnull
    const saved = JSON.parse(localStorage.getItem('anchors') ?? '{}');
    for (const uuid of app.xr.anchors.uuids ?? []) {
        if (!saved[uuid]) continue;

        app.xr.anchors.restore(uuid, (err, anchor) => {
            if (err) {
                console.error(`Failed to restore an anchor: ${err.message}`);
                return;
            }
            followAnchor(anchor);
        });
    }
});
```

復元したアンカーは`uuid`に識別子を持ち、`persistent`が`true`になります。アンカーを復元しないようにするには、`anchor.forget()`を呼び出します。復元していないアンカーの場合は、`app.xr.anchors.forget(uuid)`を呼び出します。デバイスはサイトごとに保持できるアンカーの数を制限しているため、ユーザーが取り除いたアンカーは、デバイスに忘れさせてください。Meta Questが保持するのはサイトごとに8個までで、プライベートブラウジングでは1つも保持しません。また、ユーザーがサイトのデータを消去するとデバイスはアンカーも削除するため、`restore()`の失敗は通常起こりうるものとして扱ってください。

## 関連情報 {#see-also}

- [ヒットテスト](/user-manual/xr/ar/hit-testing/) - コンテンツを固定する表面の検出
- [XrAnchors](https://api.playcanvas.com/engine/classes/XrAnchors.html)と[XrAnchor](https://api.playcanvas.com/engine/classes/XrAnchor.html) - APIリファレンス

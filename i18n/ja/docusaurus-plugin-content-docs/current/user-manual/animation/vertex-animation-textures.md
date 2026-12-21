---
title: 頂点アニメーションテクスチャ
description: "頂点アニメーションテクスチャ (VAT) を使って、数千体のアニメーションするキャラクターの群衆を1回のドローコールでレンダリングします。VatBakerでスキンメッシュのglTFキャラクターをベイクし、VatHandlerで.vatファイルを読み込み、VatRendererで各キャラクターの再生、クロスフェード、移動、色付けを行います。"
---

**頂点アニメーションテクスチャ** (Vertex Animation Textures、VAT) は、数千体のアニメーションするキャラクターの群衆を1回のドローコールでレンダリングします。スキンメッシュのキャラクターのアニメーションを、すべてのフレームにおけるすべての頂点の位置と法線を保持するテクスチャへ、あらかじめベイクしておきます。実行時には、頂点シェーダーがそのテクスチャから各キャラクターのフレームを読み取るので、CPUでスケルトンを評価することはなく、すべてのキャラクターが1つのインスタンス化されたメッシュとして描画されます。

<EngineExample id="animation/vat-characters" title="VAT Characters" />

各キャラクターは、それぞれのアニメーションを、それぞれの速度と時間で、それぞれの位置、回転、大きさで再生します。その速さと引き換えに、VATは[Animコンポーネント](/user-manual/animation/playing-animations/)が提供する機能の多くを持ちません。

| | Animコンポーネント | 頂点アニメーションテクスチャ |
| --- | --- | --- |
| ドローコールあたりのキャラクター数 | 1体 | 数千体 |
| アニメーションの再生 | クリップ、ステートグラフ、ブレンドツリー、レイヤー、マスク | キャラクターごとにベイクしたアニメーション1つ、または2つの間のクロスフェード |
| ボーン | 読み取りや移動ができるので、キャラクターに剣を持たせたり、目標の方を向かせたりできる | 実行時には使えない |
| アニメーションイベント | あり | なし |

VATは背景の群衆、軍隊、観客、群れに使い、プレイヤーが近くで見たり操作したりするキャラクターにはAnimコンポーネントを使います。

## 仕組み {#how-it-works}

VATは2つのステップで動作します。

1. **ベイク。** [`VatBaker`](#baking-a-vat-file)が、スキンメッシュのglTFキャラクターのすべてのアニメーションを再生し、スキニングされた頂点を一定のレートでサンプリングして、`.vat`ファイルに書き出します。通常は、アプリケーションを作るときに一度だけ行います。
2. **再生。** アプリケーションは[`VatHandler`](#loading-a-vat-file)で`.vat`ファイルを`VatResource`に読み込み、[`VatRenderer`](#rendering-characters)でそこから任意の数のキャラクターを描画します。

`.vat`ファイルには、頂点アニメーションテクスチャ、キャラクターのメッシュ、名前と長さを含むアニメーションの一覧、そして必要に応じてベースカラーテクスチャが含まれます。このフォーマットには次の制限があります。

- **メッシュは1つ。** キャラクターは1つのスキンメッシュでなければなりません。複数のメッシュでできたキャラクターは、パーツごとに複数のファイルとしてベイクします。
- **ベースカラーテクスチャは1つ。** マテリアルのベースカラーテクスチャだけが保存されます。法線マップなど、ほかのマテリアルのテクスチャは保存されません。
- **ループするアニメーション。** すべてのアニメーションはループとしてベイクされます。最初のフレームが最後のフレームの後にもう一度保存され、最後のフレームが最初のフレームへ滑らかにつながります。アニメーションを一度だけ再生することもできます。[アニメーションの再生](#playing-animations)を参照してください。

VATのクラスはエンジンのextrasに含まれています。デフォルトでは登録も読み込みもされないので、アプリケーションはインポートしたときだけそれらをバンドルします。

## VATファイルのベイク {#baking-a-vat-file}

`VatBaker`は、読み込んだglTFキャラクターをベイクします。glTFファイルのアニメーションは`featureAnim`がある場合にだけ読み込まれるので、ベイクするアプリケーションはfeaturesに`featureAnim`を含める必要があります。

```javascript
import { AppBase, AppOptions, Asset, VatBaker, featureAnim, featureGltfAssets } from 'playcanvas';

const createOptions = new AppOptions();
createOptions.graphicsDevice = device;
createOptions.features = [featureGltfAssets, featureAnim /* , ... */];

const app = new AppBase(canvas);
app.init(createOptions);
app.start();

const character = new Asset('character', 'gltf', { url: 'character.glb' });
character.ready(async () => {
    const baker = new VatBaker(app);
    const buffer = await baker.bake(character.resource, {
        fps: 10,
        embedAlbedo: true,
        normalize: true
    });
    // bufferは.vatファイルを保持するArrayBufferです
});
app.assets.add(character);
app.assets.load(character);
```

ベイクのオプションは次のとおりです。

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `fps` | `10` | アニメーションをサンプリングするレート (フレーム毎秒)。フレームは実行時にブレンドされるので、通常は低いレートで十分です。 |
| `embedAlbedo` | `true` | ベースカラーテクスチャをファイルに保存し、ファイル単体で完結させます。テクスチャのエンコードにはブラウザーが必要です。 |
| `albedoMaxSize` | `1024` | ベースカラーテクスチャを縮小する最大サイズ。 |
| `albedoQuality` | `0.9` | 保存するベースカラーテクスチャのJPEG品質。 |
| `normalize` | `true` | キャラクターの高さが1単位になるように拡大縮小と移動を行い、原点を中心に、足元が高さ0に来るようにします。レンダリングするときに、各キャラクターを好きな高さに拡大縮小します。 |

結果を残すには、バッファを`.vat`ファイルとして保存し、次のセクションの方法で読み込みます。すぐに使うには、そこから直接リソースを作成します。

```javascript
const resource = await VatResource.fromArrayBuffer(app.graphicsDevice, buffer);
```

[VAT Charactersのサンプル](https://playcanvas.com/examples/#/animation/vat-characters)は、選んだGLBをベイクし、結果を`.vat`ファイルとして保存します。

## VATファイルの読み込み {#loading-a-vat-file}

`VatHandler`を一度登録し、`.vat`ファイルを`vat`タイプのアセットとして読み込みます。

```javascript
import { Asset, VatHandler } from 'playcanvas';

app.loader.addHandler('vat', new VatHandler(app));

const asset = new Asset('character', 'vat', { url: 'character.vat' });
asset.ready(() => {
    const resource = asset.resource; // VatResource
    console.log(resource.animations.map(animation => animation.name));
});
app.assets.add(asset);
app.assets.load(asset);
```

リソースは、ファイルの内容を表します。

| プロパティまたはメソッド | 説明 |
| --- | --- |
| `animations` | アニメーションの一覧。それぞれ`name`、秒単位の`duration`、そのフレームを持ちます。 |
| `getAnimationIndex(name)` | その名前のアニメーションのインデックス。なければ-1。 |
| `albedoTexture` | ファイルに保存されたベースカラーテクスチャ。保存されていなければ`null`。 |
| `bounds` | すべてのアニメーションのすべてのフレームを覆う、キャラクターのバウンディングボックス。 |

リソースは読み込んだ後は読み取り専用で、任意の数のレンダラーがそこから描画できます。

## キャラクターのレンダリング {#rendering-characters}

`VatRenderer`は、1つのリソースのキャラクターを1回のドローコールで描画します。レンダラーにはマテリアルが必要で、それはアプリケーションが作成して所有します。レンダラーは、頂点アニメーションテクスチャを読み取るようにマテリアルを設定します。

```javascript
import { StandardMaterial, Vec3, VatRenderer } from 'playcanvas';

const material = new StandardMaterial();
material.diffuseMap = resource.albedoTexture;

const renderer = new VatRenderer(app, resource, {
    material,
    capacity: 1000
});
app.root.addChild(renderer.entity);
renderer.entity.render.castShadows = true;

renderer.count = 100;
for (let i = 0; i < renderer.count; i++) {
    renderer.setPosition(i, new Vec3((i % 10) * 2, 0, Math.floor(i / 10) * 2));
    renderer.setScale(i, 1.8);
    renderer.setAnimation(i, 'Walk', 1, true, Math.random());
}

app.on('update', dt => renderer.update(dt));
```

- **エンティティ。** レンダラーはRenderコンポーネントを持つエンティティを作成します。それをシーンに追加します。キャラクターはそのエンティティを基準に配置され、そのRenderコンポーネントで影の投影とレイヤーを設定します。
- **更新。** 毎フレーム一度`update(dt)`を呼び出します。すべてのキャラクターのアニメーションを進め、変更された内容をGPUにアップロードします。
- **キャラクター。** キャラクターには0から番号が振られ、`count`で描画する数を設定します。`capacity`で、レンダラーがあらかじめメモリを確保する数を設定します。`count`がそれを超えると、自動的に増えます。
- **カリング。** レンダラーは群衆全体を囲むバウンディングボックスを保持し、群衆がカメラの視野の外にあるときはカリングします。

各キャラクターは`setPosition`、`setRotation`、`setEulerAngles`、`setScale`で配置するか、`setTransform`でまとめて配置します。キャラクターのスケールは均一で、1つの数値です。

キャラクターを削除するには、`removeAt(index)`を呼び出します。最後のキャラクターを、そのすべての状態とともに空いた場所へ移し、`count`を1減らします。移動したキャラクターの元のインデックスを返し、何も移動しなかったときは-1を返します。これを使って、アプリケーションがキャラクターごとに持つデータを更新します。

```javascript
const from = renderer.removeAt(index);
if (from !== -1) {
    speeds[index] = speeds[from];
}
```

### マテリアルの選択 {#choosing-a-material}

- **`StandardMaterial`** は、シーンのほかの部分と同じようにキャラクターをライティングし、影、環境、すべてのライトがキャラクターに届きます。`diffuseMap`にリソースの`albedoTexture`を設定します。
- **`ShaderMaterial`** はレンダリングのコストが低く、完全なライティングを必要としない群衆に向いています。頂点シェーダーは`transformCoreVS`と`normalCoreVS`のチャンクをインクルードし、そこにある`getModelMatrix()`、`getLocalPosition()`、`getLocalNormal()`を使います。`attributes`には、レンダラーがキャラクターごとに供給するアトリビュートである`VatRenderer.instanceAttributes`を含める必要があります。

```javascript
const material = new ShaderMaterial({
    uniqueName: 'VatCharacterShader',
    vertexGLSL, fragmentGLSL, vertexWGSL, fragmentWGSL,
    attributes: {
        vertex_position: SEMANTIC_POSITION,
        vertex_normal: SEMANTIC_NORMAL,
        aUv0: SEMANTIC_TEXCOORD0,
        ...VatRenderer.instanceAttributes
    }
});
```

[VAT Charactersのサンプル](https://playcanvas.com/examples/#/animation/vat-characters)には、出発点にできる完全なシェーダーマテリアルがGLSLとWGSLの両方で含まれています。

レンダラーは渡されたマテリアルだけをバンドルするので、`ShaderMaterial`を使うアプリケーションは`StandardMaterial`をバンドルしません。

## アニメーションの再生 {#playing-animations}

`setAnimation`は、キャラクターをすぐにアニメーションへ切り替えます。アニメーションの名前か、`resource.animations`でのインデックスを指定し、続けて必要に応じて速度、ループするかどうか、開始する秒単位の時間を指定します。

```javascript
renderer.setAnimation(0, 'Walk');               // 速度1、ループ、最初から
renderer.setAnimation(1, 'Walk', 1.5, true, 0.3);
renderer.setAnimation(2, 'Death', 1, false);    // 一度だけ再生し、最後のフレームで止まります
```

上のようにキャラクターをランダムな時間から開始すると、群衆が揃って動くのを防げます。

キャラクターの再生は次のメソッドで制御します。それぞれに対応するゲッターがあります。

| メソッド | 説明 |
| --- | --- |
| `setSpeed(index, speed)` | 再生速度。負の速度で逆再生、0で一時停止します。 |
| `setLoop(index, loop)` | アニメーションをループするかどうか。 |
| `setTime(index, time)` | 秒単位の再生時間。 |
| `getAnimation(index)` | 再生中のアニメーションのインデックス。 |

`isFinished(index)`は、ループしないアニメーションが終わりに達するとtrueになります。ループするアニメーションでは常にfalseです。

## クロスフェード {#cross-fading}

キャラクターをあるアニメーションから別のアニメーションへ滑らかにブレンドするには、`blending`を指定してレンダラーを作成し、フェードの秒数を指定して`crossFade`を呼び出します。

```javascript
const renderer = new VatRenderer(app, resource, { material, blending: true });

renderer.crossFade(0, 'Idle', 0.4);
renderer.crossFade(1, 'Walk', 0.4, 1.2); // 速度1.2
```

フェード中は両方のアニメーションが再生され、フェードが終わると、キャラクターは新しいアニメーションだけを再生します。キャラクターがフェードしている間、再生のメソッドとそのゲッターは、フェード先のアニメーションに対して働きます。

`getFadeWeight(index)`は、フェードの進み具合を0から1で返し、キャラクターがフェードしていないときは0を返します。これを使って動きをアニメーションに合わせます。たとえば、歩きから立ち止まりへフェードするキャラクターを減速させます。

```javascript
const weight = renderer.getFadeWeight(i);
const moving = stopping[i] ? 1 - weight : 1;
```

ブレンドにはコストがあるので、デフォルトでは無効です。各キャラクターが持つデータが少し増え、フェード中のキャラクターはテクスチャから2倍の量を読み取ります。`blending`なしでは、`crossFade`はすぐに切り替えます。

## 大きな群衆の移動 {#moving-large-crowds}

大きな群衆では、毎フレームキャラクターごとにメソッドを呼び出すコストが積み重なります。代わりに、すべてのキャラクターのトランスフォームをレンダラーの配列に直接書き込み、`markTransformsDirty`を呼び出します。

| 配列 | キャラクターごとの内容 |
| --- | --- |
| `positions` | 3つの数値: x、y、z |
| `rotations` | 4つの数値、クォータニオン: x、y、z、w |
| `scales` | 1つの数値 |

```javascript
const positions = renderer.positions;
const rotations = renderer.rotations;

for (let i = 0; i < renderer.count; i++) {
    positions[i * 3] += Math.sin(headings[i]) * speeds[i] * dt;
    positions[i * 3 + 2] += Math.cos(headings[i]) * speeds[i] * dt;

    // y軸周りの回転
    rotations[i * 4 + 1] = Math.sin(headings[i] * 0.5);
    rotations[i * 4 + 3] = Math.cos(headings[i] * 0.5);
}
renderer.markTransformsDirty();
```

配列は`capacity`が変わると置き換えられるので、保持し続けずに、キャラクターを追加した後で読み直してください。

## キャラクターごとのデータ {#per-character-data}

各キャラクターに、色など、マテリアルが読み取る追加のデータを持たせられます。レンダラーを作成するときに`instanceFields`にデータを並べ、`getInstanceArray`が返す配列に書き込み、`markInstanceDataDirty`を呼び出します。

たとえば、キャラクターごとの色です。`diffuseVertexColor`を有効にした`StandardMaterial`は、ベースカラーにこの色を掛け合わせます。

```javascript
const material = new StandardMaterial();
material.diffuseMap = resource.albedoTexture;
material.diffuseVertexColor = true;

const renderer = new VatRenderer(app, resource, {
    material,
    instanceFields: [
        { name: 'tint', semantic: SEMANTIC_COLOR, components: 4, type: TYPE_UINT8, normalize: true }
    ]
});

renderer.count = 100;
const tint = renderer.getInstanceArray('tint'); // Uint8Array、キャラクターごとに4つの数値
for (let i = 0; i < renderer.count; i++) {
    tint.set([200 + Math.random() * 55, 200 + Math.random() * 55, 200 + Math.random() * 55, 255], i * 4);
}
renderer.markInstanceDataDirty();
```

各フィールドには次の項目があります。

- **`name`**: `getInstanceArray`に渡す名前。
- **`semantic`**: マテリアルがフィールドを読み取る頂点アトリビュート。`SEMANTIC_COLOR`、`SEMANTIC_ATTR9`、`SEMANTIC_ATTR10`、`SEMANTIC_ATTR15`が空いています。`ShaderMaterial`では、そのセマンティクスで`attributes`にフィールドを記載します。
- **`components`**: 1から4。
- **`type`**: 数値には`TYPE_FLOAT32` (デフォルト)、バイトには`TYPE_UINT8`。`TYPE_UINT8`のフィールドは4つの成分を持ち、`normalize: true`を指定すると、シェーダーはそのバイトを0から1の値として読み取ります。

トランスフォームの配列と同じく、フィールドの配列も`capacity`が変わると置き換えられます。

## 後片付け {#cleaning-up}

```javascript
renderer.destroy(); // エンティティとレンダラーのバッファ
material.destroy(); // レンダラーが破棄しない、自分のマテリアル
asset.unload();     // リソース
```

リソースのアセットをアンロードする前に、そのリソースから描画するレンダラーを破棄してください。`VatResource.fromArrayBuffer`で作成したリソースにはアセットがないので、不要になったら`destroy()`を呼び出します。

## 関連情報 {#see-also}

- [VAT Charactersのサンプル](https://playcanvas.com/examples/#/animation/vat-characters) - クロスフェード、キャラクターごとの色、ブラウザー内でのベイクを使った群衆
- [ハードウェアインスタンシング](/user-manual/graphics/advanced-rendering/hardware-instancing/) - VATの土台となるレンダリング技術
- [アニメーションの再生](/user-manual/animation/playing-animations/) - ステートグラフ、ブレンドツリー、ボーンが必要なキャラクター向けのAnimコンポーネント
- [VatRenderer](https://api.playcanvas.com/engine/classes/VatRenderer.html)、[VatResource](https://api.playcanvas.com/engine/classes/VatResource.html)、[VatHandler](https://api.playcanvas.com/engine/classes/VatHandler.html)、[VatBaker](https://api.playcanvas.com/engine/classes/VatBaker.html) - エンジンのAPIリファレンス

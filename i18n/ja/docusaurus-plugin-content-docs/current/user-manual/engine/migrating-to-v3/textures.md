---
title: テクスチャ
description: テクスチャのコードをEngine V2からEngine V3へ移行する方法です。lock、setSource、uploadに代わるTexture#write、VideoTexture、getSourceとreadのオプション形式、削除されたテクスチャのオプションとピクセルフォーマット、devicerestoringイベントを解説します。
---

Engine V3では、テクスチャデータを1つのメソッド [`Texture#write`](https://api.playcanvas.com/engine/classes/Texture.html#write) で書き込みます。このメソッドはデータをすぐにアップロードし、テクスチャのサイズを変更することはありません。`lock`、`unlock`、`setSource`、`upload` を置き換えます。API全体については[テクスチャ](../../graphics/textures.md)を参照してください。

アプリケーションを現在のAPIに移行している間は、[`featureLegacyTexture`](#keeping-v2-code-running) でV2のメソッドを使用できます。

## 概要 {#summary}

| Engine V2 | Engine V3 |
| --- | --- |
| `texture.lock()` と `texture.unlock()` | `texture.write(pixels)` |
| `texture.lock({ mode: TEXTURELOCK_READ })` | `texture.getSource()` |
| `texture.setSource(image)` | `texture.write(image)`。サイズが異なる場合は `texture.resize()` の後 |
| `texture.upload()`（ビデオでは毎フレーム） | `texture.write(source)` を再度呼び出すか、[`VideoTexture`](#videos) |
| `texture.getSource(mipLevel)` | `texture.getSource({ mipLevel, face, layer })` |
| `texture.read(x, y, width, height, options)` | `texture.read({ x, y, width, height, ...options })` |
| `texture.pot` | `math.isPowerOfTwo(texture.width) && math.isPowerOfTwo(texture.height)` |
| `texture.flipY`、`flipY` オプション | 削除。[削除されたオプション](#removed-options)を参照 |
| `texture.premultiplyAlpha`、`premultiplyAlpha` オプション | `texture.write(source, { premultiplyAlpha: true })` |
| `PIXELFORMAT_RGB8` などのピクセルフォーマット | [削除されたピクセルフォーマット](#removed-pixel-formats)を参照 |

## データの書き込み {#writing-data}

### lockとunlock {#lock-and-unlock}

`lock` は書き込むための型付き配列を返し、`unlock` がそれをアップロードしていました。代わりに独自の型付き配列にデータを入れて、それを書き込みます。`mipLevel` を指定しない書き込みは、`unlock` と同様に、そこからミップマップを生成します。

```javascript
// Engine V2
const pixels = texture.lock();
pixels.fill(255);
texture.unlock();

// Engine V3
const pixels = new Uint8Array(texture.width * texture.height * 4);
pixels.fill(255);
texture.write(pixels);
```

`lock` の `level` と `face` オプションは、`write` の `mipLevel` と `face` オプションになります。`mipLevel` を指定した場合は、アプリケーションがミップマップを管理します。他のミップレベルも書き込むか、[`Texture#generateMipmaps`](https://api.playcanvas.com/engine/classes/Texture.html#generatemipmaps) で生成します。`write` は、ミップレベルの一部の領域、テクスチャ配列のレイヤー、ボリュームテクスチャの深度スライスにも書き込めます。

`lock` が読み取りモードで返していた、テクスチャに最後に書き込まれたデータを読み取るには、[`Texture#getSource`](https://api.playcanvas.com/engine/classes/Texture.html#getsource) を使用します。型付き配列またはブラウザのソースを参照で返すため、テクスチャを変更するには `write` を使用してください。

### setSource {#setsource}

`setSource` は、テクスチャのサイズをソースに合わせて変更していました。`write` はテクスチャのサイズを変更せず、ブラウザのソースは書き込むミップレベルと同じサイズである必要があります。テクスチャをソースのサイズで作成するか、先にサイズを変更してください。

```javascript
// Engine V2
texture.setSource(image);

// Engine V3
texture.resize(image.width, image.height);
texture.write(image);
```

[`Texture#resize`](https://api.playcanvas.com/engine/classes/Texture.html#resize) はテクスチャの内容を破棄するため、サイズが変わるときだけ呼び出してください。

キューブマップでは6つの面の配列を渡していました。代わりに各面を書き込みます。WebGLはすべての面のミップマップを一度に生成するため、ミップマップを1回だけ生成するには、各面をミップレベル0に書き込み、最後の面の後でミップマップを生成します。

```javascript
faces.forEach((face, index) => cubemap.write(face, { face: index, mipLevel: 0 }));
cubemap.generateMipmaps();
```

[HTML in Canvas](../../graphics/advanced-rendering/html-in-canvas.md) APIで描画するHTML要素は、テクスチャのサイズに合わせて拡大縮小して描画され、テクスチャのサイズは要素のサイズに追従しません。テクスチャを描画するサイズで作成し、キャンバスの `paint` イベントのたびに要素を再度書き込んでください。

### upload {#upload}

`upload` は、`setSource` で設定したソース（例えば描画したキャンバスや、ビデオの現在のフレーム）を再度書き込んでいました。代わりにソースを再度書き込みます。

```javascript
// Engine V2
texture.upload();

// Engine V3
texture.write(canvas);
```

ビデオには、次に説明する `VideoTexture` を使用してください。

## ビデオ {#videos}

[`VideoTexture`](https://api.playcanvas.com/engine/classes/VideoTexture.html) は、テクスチャにビデオ要素を表示し続けます。ビデオに新しいフレームがあるときだけそのフレームを書き込み、ビデオのサイズが判明したときや変わったときにテクスチャのサイズをビデオに合わせます。テクスチャ、その `setSource`、毎フレームの `upload` を置き換えます。

```javascript
// Engine V2
const texture = new Texture(app.graphicsDevice, { format: PIXELFORMAT_RGB8 });
texture.setSource(video);
app.on('update', () => texture.upload());

// Engine V3
const videoTexture = new VideoTexture(app.graphicsDevice, video);
material.emissiveMap = videoTexture.texture;
```

ビデオ要素は引き続きアプリケーションが制御し、再生、一時停止、シークを行います。`resize` イベントはビデオのサイズを通知し、`frame` イベントは書き込まれた各フレームを通知します。不要になったらビデオテクスチャを破棄してください。

```javascript
videoTexture.on('resize', (width, height) => {
    screen.setLocalScale(width / height, 1, 1);
});
videoTexture.destroy();
```

## データの読み取り {#reading-data}

### getSource {#getsource}

`getSource` はオプションオブジェクトを受け取り、ミップレベルと、キューブマップの面またはテクスチャ配列のレイヤーを指定します。1つの面またはレイヤーのデータを返します。`getSource(mipLevel)` は、キューブマップの各面のデータを持つ配列を返していました。

```javascript
// Engine V2
const faces = cubemap.getSource(0);

// Engine V3
const faces = [0, 1, 2, 3, 4, 5].map(face => cubemap.getSource({ face }));
```

`getSource` は、テクスチャがCPUメモリーに保持しているデータ（各ミップレベル全体への最後の書き込み）を返します。一部だけを書き込んだミップレベル、生成したミップレベル、レンダリング先にしたミップレベルについては `null` を返します。そのような内容をGPUからダウンロードするには、[`Texture#read`](https://api.playcanvas.com/engine/classes/Texture.html#read) を使用してください。

### read {#read}

`read` は領域をオプションオブジェクトで受け取り、領域を指定しない場合はミップレベル全体を読み取ります。

```javascript
// Engine V2
const pixels = await texture.read(0, 0, texture.width, texture.height, { mipLevel: 0 });

// Engine V3
const pixels = await texture.read({ mipLevel: 0 });
const region = await texture.read({ x: 8, y: 8, width: 16, height: 16 });
```

## 削除されたオプション {#removed-options}

- **`flipY`** は、プロパティとコンストラクタのオプションの両方が削除されました。画像を意図した向きで作成するか、マテリアルやシェーダーでテクスチャ座標のVを反転してください。画像、キャンバス、ビデオ、ImageDataは、`write` の `flipY` オプションで書き込み時に反転することもできます。ImageBitmapは、`createImageBitmap` の `imageOrientation` オプションで作成時に向きを設定します。
- **`premultiplyAlpha`** は、プロパティとコンストラクタのオプションの両方が削除されました。事前乗算するブラウザのソースごとに、`write` に `premultiplyAlpha` オプションを渡してください。
- **`pot`** は `featureLegacyTexture` に含まれます。代わりに [`math.isPowerOfTwo`](https://api.playcanvas.com/engine/variables/math.html) で幅と高さを判定してください。

## 削除されたピクセルフォーマット {#removed-pixel-formats}

次のピクセルフォーマットは削除されました。これらのフォーマットでテクスチャを作成すると、デバッグ版Engineが報告します。

| 削除されたフォーマット | 代わりに使用するフォーマット |
| --- | --- |
| `PIXELFORMAT_A8`、`PIXELFORMAT_L8`、`PIXELFORMAT_LA8` | `PIXELFORMAT_R8` または `PIXELFORMAT_RG8`。シェーダーでは赤と緑のチャンネルを読み取ります |
| `PIXELFORMAT_RGB565`、`PIXELFORMAT_RGBA5551`、`PIXELFORMAT_RGBA4` | `PIXELFORMAT_RGBA8` |
| `PIXELFORMAT_RGB8`、`PIXELFORMAT_SRGB8` | `PIXELFORMAT_RGBA8`、`PIXELFORMAT_SRGBA8` |
| `PIXELFORMAT_RGB16F`、`PIXELFORMAT_RGB32F` | `PIXELFORMAT_RGBA16F`、`PIXELFORMAT_RGBA32F` |
| `PIXELFORMAT_ETC1` | 同じデータを読み取れる `PIXELFORMAT_ETC2_RGB` |
| `PIXELFORMAT_ATC_RGB`、`PIXELFORMAT_ATC_RGBA` | `PIXELFORMAT_ASTC_4x4`、`PIXELFORMAT_ETC2_RGB`、または `PIXELFORMAT_ETC2_RGBA` |
| `PIXELFORMAT_PVRTC_*` フォーマット | `PIXELFORMAT_ASTC_4x4`、`PIXELFORMAT_ETC2_RGB`、または `PIXELFORMAT_ETC2_RGBA` |

## デバイスの復元 {#device-restore}

グラフィックスデバイスがデバイスロストから復旧すると、デバイスは `devicerestored` の前に `devicerestoring` イベントを発生させるようになりました。再度読み込むテクスチャなど、非同期に復元するコンテンツはそのハンドラーで復元し、その処理のPromiseを `waitUntil` に渡します。処理が完了するまでアプリケーションはフレームをレンダリングせず、その後に `devicerestored` が発生します。`devicerestored` でコンテンツを同期的に復元しているアプリケーションは、変更の必要がありません。[デバイスロストと復旧](../../graphics/advanced-rendering/device-loss.md)を参照してください。

## V2のコードを動作させ続ける {#keeping-v2-code-running}

[`featureLegacy`](index.md#how-to-migrate) に含まれる [`featureLegacyTexture`](https://api.playcanvas.com/engine/variables/featureLegacyTexture.html) は、次のV2のAPIを `write` を使って `Texture` に定義し、デバッグ版Engineがそれぞれの使用を報告します。

- `lock`、`unlock`、`lockedMode`
- `setSource` と `upload`。テクスチャのサイズをソースに合わせ、ソースに設定したビデオのサイズが変わったときにはそのサイズに合わせます
- `pot`
- 数値を受け取る形式の `getSource(mipLevel)` と `read(x, y, width, height, options)`

```javascript
const options = new AppOptions();
options.features = [featureAll, featureLegacyTexture];
```

削除されたオプションとピクセルフォーマットは元に戻りません。

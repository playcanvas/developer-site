---
title: 深度センシング
description: "PlayCanvasのAR深度センシング：各ピクセルにおける現実世界までの距離のリクエスト、スマートフォンとヘッドセットが提供するもの、CPUでのある点の距離の測定、シェーダーでの深度テクスチャの使用について説明します。"
---

深度センシングは、ビューの各ピクセルで現実世界がデバイスからどれだけ離れているかを、深度マップとして毎秒何回も測定します。デバイスのカメラや深度センサーに映るすべてのものが対象で、人や動いているものも含まれます。そのため、仮想オブジェクトを現実の手の後ろに隠したり、ユーザーが見ているものと同じ距離にコンテンツを置いたり、エフェクトを現実の面に反応させたりできます。

![左はARで見たキッチン、右は同じビューの深度マップ。近い面ほど暗い](/img/user-manual/xr/ar/depth-sensing/depth.webp)

<EngineExample id="xr/ar-camera-depth" title="AR Camera Depth" />

## 深度センシングのリクエスト {#requesting-depth-sensing}

ARセッションを開始するときに、希望する用途とデータ形式を指定して、深度センシングをリクエストします。

```javascript
camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
    depthSensing: {
        usagePreference: XRDEPTHSENSINGUSAGE_CPU,
        dataFormatPreference: XRDEPTHSENSINGFORMAT_F32
    }
});

app.xr.on('start', () => {
    if (app.xr.views.availableDepth) {
        console.log(`Depth sensing: ${app.xr.views.depthUsage}, ${app.xr.views.depthFormat}`);
    }
});
```

**用途**は、深度マップがどこにあるかを表します。JavaScriptから読み取れるメモリ上（`XRDEPTHSENSINGUSAGE_CPU`）か、GPU上のテクスチャ（`XRDEPTHSENSINGUSAGE_GPU`）です。**データ形式**は、各値の格納方法です。32ビット浮動小数点数（`XRDEPTHSENSINGFORMAT_F32`）、2バイト（`XRDEPTHSENSINGFORMAT_L8A8`）、16ビット整数（`XRDEPTHSENSINGFORMAT_R16U`）のいずれかです。エンジンはまず希望した設定をリクエストし、次にそれ以外の設定をリクエストするため、セッションはデバイスが提供するいずれかの設定になります。どちらのオプションも省略でき、`depthSensing: {}`ではどの設定でも受け入れます。

`app.xr.views.supportedDepth`は、ブラウザーが深度センシングを実装している場合に`true`になり、`availableDepth`は、深度センシングのあるセッションが開始すると`true`になります。`depthUsage`と`depthFormat`はセッションで得られた設定を表し、`depthGpuOptimized`はGPUの用途で`true`になります。ブラウザーの実装に基づいて、各デバイスが提供するものは次のとおりです。

| デバイス | 用途 | 形式 | 深度マップ |
| --- | --- | --- | --- |
| Androidスマートフォン | CPU | 2バイトまたは16ビット整数（ミリメートル単位） | 1つ |
| Android XRヘッドセット | CPU | 32ビット浮動小数点数（メートル単位）、または16ビットの形式（ミリメートル単位） | 目ごとに1つ |
| Meta Quest 3と3S | GPU | Metaは公開していません。値は距離に比例しません | 目ごとに1つ（1つのテクスチャのレイヤーとして） |

そのため、すべての環境で動作させるコードは、両方の用途に対応する必要があります。GPUの深度センシングにはWebGLデバイスが必要です。[グラフィックスデバイスの選択](/user-manual/xr/using-webxr/#choosing-a-graphics-device)を参照してください。

## 距離の測定 {#measuring-a-distance}

CPUの用途では、ビューの`getDepth(u, v)`が、ビュー上のある点における現実世界までの距離をメートル単位で返します。`u`と`v`は、ビューの左上隅を起点として0から1の範囲です。深度がまだ不明な間と、GPUの用途では常に、`null`を返します。ビューはセッションの開始後に追加されるため、`update`の中で読み取ってください。

```javascript
app.on('update', () => {
    // スマートフォンにはビューが1つ、ヘッドセットには目ごとに1つある
    const view = app.xr.views.list[0];
    const distance = view?.getDepth(0.5, 0.5) ?? null;
    if (distance !== null) {
        console.log(`The real world is ${distance.toFixed(2)} m away at the center of the view`);
    }
});
```

距離は、カメラの平面からビューの方向に沿って測定されます。ビューの中心でこの距離が表す点を求めるには、カメラからその距離だけ前方に進みます。[AR Depth Sensing Placer](https://playcanvas.com/examples/#/xr/ar-depth-sensing-placer)の例でも、この位置にオブジェクトを置いています。

```javascript
const point = camera.getPosition().clone().add(camera.forward.clone().mulScalar(distance));
```

## 深度テクスチャ {#the-depth-texture}

どちらの用途でも、各ビューの`textureDepth`は、エンジンが毎フレーム深度マップで更新する[`Texture`](https://api.playcanvas.com/engine/classes/Texture.html)で、シェーダーから読み取れます。ビューが1つの場合は2Dテクスチャです。目ごとにビューがある場合は、目ごとにレイヤーを持つテクスチャ配列です。ピクセル形式は`app.xr.views.depthPixelFormat`です。

| データ形式 | ピクセル形式 | 各値 |
| --- | --- | --- |
| `XRDEPTHSENSINGFORMAT_F32` | `PIXELFORMAT_R32F` | 赤チャンネルの浮動小数点数 |
| `XRDEPTHSENSINGFORMAT_L8A8` | `PIXELFORMAT_LA8` | 輝度とアルファの2バイトに分割された16ビット整数 |
| `XRDEPTHSENSINGFORMAT_R16U` | `PIXELFORMAT_DEPTH` | 16ビット整数 |

:::note

エンジン2.24では、Android XRヘッドセットのように目ごとにビューがあるCPUセッションで、深度テクスチャが空のままになります。その場合は`getDepth()`を使ってください。

:::

値をメートルに変換するには、ビューの`depthValueToMeters`を掛けます。メートル単位の浮動小数点数では1、ミリメートル単位の整数では0.001です。深度マップは必ずしもビューと位置が揃っていないため、テクスチャを読み取る前に、ビューのUV座標をビューの`depthUvMatrix`で変換してください。この行列は深度マップのサイズが変わると変わることがあり、ビューはそれを`depth:resize`イベントで報告します。ただし、このイベントはビューの`add`イベントより前にも発生するため、行列は毎フレーム設定してください。

次のシェーダーは、ビューを覆う平面に深度をグレーの濃淡で描画します。2Dテクスチャとテクスチャ配列のどちらからでも、2バイトの値と浮動小数点数の値を読み取れます。

```javascript
const vertexGLSL = /* glsl */ `
    attribute vec3 aPosition;
    uniform mat4 matrix_model;
    uniform mat4 matrix_viewProjection;
    void main(void) {
        gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0);
    }
`;

const fragmentGLSL = /* glsl */ `
    uniform vec4 screen_size;
    uniform mat4 matrix_depth_uv;
    uniform float depth_raw_to_meters;

    #ifdef XRDEPTH_ARRAY
        uniform int view_index;
        uniform highp sampler2DArray depthMap;
    #else
        uniform sampler2D depthMap;
    #endif

    void main(void) {
        vec2 uvScreen = gl_FragCoord.xy * screen_size.zw;

        #ifdef XRDEPTH_ARRAY
            // 両目は1つのレンダーターゲットを左右に並べて共有する
            uvScreen = uvScreen * vec2(2.0, 1.0) - vec2(view_index, 0.0);
            vec3 uv = vec3((matrix_depth_uv * vec4(uvScreen, 0.0, 1.0)).xy, view_index);
        #else
            vec2 uv = (matrix_depth_uv * vec4(uvScreen.x, 1.0 - uvScreen.y, 0.0, 1.0)).xy;
        #endif

        #ifdef XRDEPTH_FLOAT
            float depth = texture2D(depthMap, uv).r;
        #else
            vec2 packed = texture2D(depthMap, uv).ra;
            float depth = dot(packed, vec2(255.0, 256.0 * 255.0));
        #endif

        // カメラの位置で黒、4メートル以上で白
        depth = min(depth * depth_raw_to_meters / 4.0, 1.0);
        gl_FragColor = vec4(depth, depth, depth, 1.0);
    }
`;

const material = new ShaderMaterial();

const plane = new Entity('depth view');
plane.addComponent('render', { type: 'plane', material });
plane.setLocalPosition(0, 0, -1);
plane.setLocalEulerAngles(90, 0, 0);
plane.setLocalScale(4, 1, 4);
plane.enabled = false;
camera.addChild(plane);

app.on('update', () => {
    const view = app.xr.views.list[0];
    if (!app.xr.views.availableDepth || !view?.textureDepth) {
        plane.enabled = false;
        return;
    }

    if (!material.shaderDesc) {
        // このセッションのテクスチャの種類とデータ形式に合わせてシェーダーをコンパイルする
        material.setDefine('XRDEPTH_ARRAY', app.xr.views.list.length > 1);
        material.setDefine('XRDEPTH_FLOAT', app.xr.views.depthPixelFormat === PIXELFORMAT_R32F);
        material.shaderDesc = {
            uniqueName: 'DepthView',
            vertexGLSL,
            fragmentGLSL,
            attributes: { aPosition: SEMANTIC_POSITION }
        };
        material.update();
    }

    material.setParameter('depthMap', view.textureDepth);
    material.setParameter('matrix_depth_uv', view.depthUvMatrix.data);
    material.setParameter('depth_raw_to_meters', view.depthValueToMeters);
    plane.enabled = true;
});
```

`screen_size`と`view_index`は、エンジンがビューごとに設定する[組み込みユニフォーム](/user-manual/graphics/shaders/built-in-uniforms/)です。このシェーダーが扱うのは2バイトと浮動小数点数の値で、16ビット整数のデバイスには専用の分岐が必要です。GPUの深度値は、必ずしも距離に比例しません。Meta Questは深度バッファーと同じように非線形の形式で値を格納するため、このシェーダーではその深度マップが誤った濃淡で表示されます。

仮想オブジェクトを現実の物体の後ろに隠すには、オブジェクトのシェーダーで現実の深度と各フラグメントの深度を比較し、現実の深度より遠いフラグメントを破棄します。エンジンはこれを自動では行いません。よりシンプルで粗い方法については、[現実の物体の後ろにオブジェクトを隠す](/user-manual/xr/ar/mesh-detection/#hiding-objects-behind-real-ones)を参照してください。

## 関連情報 {#see-also}

- [メッシュ検出](/user-manual/xr/ar/mesh-detection/) - 物理演算と粗いオクルージョンに使う部屋の形状
- [カメラアクセス](/user-manual/xr/ar/camera-color/) - 深度マップと対応するカメラ画像
- [シェーダー](/user-manual/graphics/shaders/) - エンジン用のシェーダーの記述
- [XrViews](https://api.playcanvas.com/engine/classes/XrViews.html)と[XrView](https://api.playcanvas.com/engine/classes/XrView.html) - APIリファレンス

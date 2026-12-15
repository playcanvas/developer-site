---
title: Shader Chunk Migrations
description: リリースごとのシェーダーチャンクの変更、オーバーライドのコンソール警告、更新後の shaderChunksVersion の設定方法です。
---

## イントロダクション

PlayCanvas Engineのマテリアルシェーダーチャンクシステムは、より柔軟なマテリアルシステムをサポートするために、大幅な変更が加えられています。詳細については、[このページ](https://github.com/playcanvas/engine/issues/4250)を参照してください。

このページでは、既存のカスタム シェーダー チャンクの移行を支援するために、チャンクに加えられた変更点をエンジン リリース別(v1.51 以降)にリストアップしています。

## チャンク API バージョン

エンジンのデバッグバージョンは、オーバーライドされたチャンクを検出すると、ランタイムコンソールに API の変更を報告します。例えば

![Console output](/img/user-manual/graphics/shaders/migrations/console-warning.webp)

アプリケーションのチャンクが最新の API に更新されたら、そのようにフラグを立てる必要があります。例えば、マテリアルのカスタムチャンクを最新のエンジンリリース (例えば v1.55) に更新した後、次のようにチャンクオブジェクトで指定します。

```javascript
material.chunks.diffusePS = '...';
material.chunks.APIVersion = CHUNKAPI_1_55;
```

このようにすることで、コンソールに警告メッセージが表示されなくなります。

## チャンクの変更

次の表は、Engine リリースごとのチャンクの変更点をまとめたものです。

### *Engine v2.23*

#### シーンの環境テクスチャが専用のユニフォームを使用するように

v2.23 より前は、シーンの環境アトラスとスカイボックスは、マテリアル自身の環境テクスチャと同じユニフォーム名 `texture_envAtlas` および `texture_cubeMap` でマテリアルのシェーダーに渡されていました。エンジンは、シーン環境でライティングされるすべての `StandardMaterial` のパラメーターにシーンのテクスチャをコピーしていました。v2.23 からは、レンダラーがシーンのテクスチャを `scene_envAtlas` および `scene_skybox` として公開し、マテリアルは自身が所有するテクスチャのみを公開します。ライティングの環境チャンクは、`{LIT_ENV_ATLAS}` および `{LIT_ENV_CUBEMAP}` トークンを通してテクスチャを宣言・サンプリングするようになり、シェーダージェネレーターがシェーダーバリアントごとにシーンまたはマテリアルのユニフォームへ解決します。詳細は [PR #9364](https://github.com/playcanvas/engine/pull/9364) を参照してください。

これらのチャンクのカスタムオーバーライドが `texture_envAtlas` や `texture_cubeMap` をハードコードしたままの場合、独自の `envAtlas` または `cubeMap` を持つマテリアルでは引き続き動作しますが、シーン環境でライティングされるマテリアルではテクスチャを受け取れません。サンプラーが設定されないため、シェーダーはそのユニットにたまたまバインドされているテクスチャをサンプリングします。

また、v2.23 から環境の解決は「オール・オア・ナッシング」になりました。マテリアルが独自の環境テクスチャ(`envAtlas`、`cubeMap`、`sphereMap`)を 1 つでも持つ場合、反射・アンビエント・屈折のすべてにマテリアルのテクスチャのみを使用し、`cubeMap` または `sphereMap` だけを持つマテリアルのアンビエントは定数の `ambientLight` から取得されます。以前は、そのようなマテリアルはシーンのアトラスからアンビエントを取得していました。

影響を受けるチャンク:

- `src/scene/shader-lib/glsl/chunks/lit/frag/ambient.js`
- `src/scene/shader-lib/glsl/chunks/lit/frag/reflectionEnv.js`
- `src/scene/shader-lib/glsl/chunks/lit/frag/reflectionEnvHQ.js`
- `src/scene/shader-lib/glsl/chunks/lit/frag/reflectionCube.js`
- `src/scene/shader-lib/wgsl/chunks/lit/frag/ambient.js`
- `src/scene/shader-lib/wgsl/chunks/lit/frag/reflectionEnv.js`
- `src/scene/shader-lib/wgsl/chunks/lit/frag/reflectionEnvHQ.js`
- `src/scene/shader-lib/wgsl/chunks/lit/frag/reflectionCube.js`

**移行方法:** カスタムの `ambientPS`、`reflectionEnvPS`、`reflectionEnvHQPS`、`reflectionCubePS` オーバーライドで、宣言とすべてのサンプリング箇所において `texture_envAtlas` を `{LIT_ENV_ATLAS}` に、`texture_cubeMap` を `{LIT_ENV_CUBEMAP}` に置き換えてください。WGSL ではサンプラーも同じパターン `{LIT_ENV_ATLAS}Sampler` に従います。その後、`material.shaderChunksVersion = '2.23'` を設定します。

変更前 (GLSL):

```glsl
uniform sampler2D texture_envAtlas;

vec3 linearA = {reflectionDecode}(texture2D(texture_envAtlas, uv0));
```

変更後 (GLSL):

```glsl
uniform sampler2D {LIT_ENV_ATLAS};

vec3 linearA = {reflectionDecode}(texture2D({LIT_ENV_ATLAS}, uv0));
```

変更前 (WGSL):

```wgsl
var texture_envAtlas: texture_2d<f32>;
var texture_envAtlasSampler: sampler;

let raw: vec4f = textureSample(texture_envAtlas, texture_envAtlasSampler, uv);
```

変更後 (WGSL):

```wgsl
var {LIT_ENV_ATLAS}: texture_2d<f32>;
var {LIT_ENV_ATLAS}Sampler: sampler;

let raw: vec4f = textureSample({LIT_ENV_ATLAS}, {LIT_ENV_ATLAS}Sampler, uv);
```

#### `uScreenSize` → `screen_size`

フォワードシェーダーでは `screen_size` を使用してください。GLSL の宣言を `uniform vec4 uScreenSize;` から `uniform vec4 screen_size;` に、WGSL の宣言を `uniform uScreenSize: vec4f;` から `uniform screen_size: vec4f;` に変更し、すべての参照も更新します。値は引き続きキャンバスの描画バッファーの幅、高さ、幅の逆数、高さの逆数です。

`uScreenSize` を明示的に宣言する既存のシェーダーは引き続き動作しますが、デバッグビルドでは非推奨の警告が一度表示されます。`material.shaderChunksVersion` を変更してもこの警告は消えません。ユニフォーム名を変更してください。

詳細は[組み込みシェーダーユニフォーム](/user-manual/graphics/shaders/built-in-uniforms)を参照してください。

---

### *Engine v2.20*

#### MSDF テキストレンダリングの刷新

`ElementComponent` のテキストで使用される `msdfPS` チャンクが刷新され、グリフを本来の(デザイナーが意図した)エッジでレンダリングし、距離フィールドの勾配からアンチエイリアスを行うようになりました。これにより、`f` の横棒など細い接合部を崩していた固定的な内側への収縮(erosion)が修正されました。詳細は [PR #8935](https://github.com/playcanvas/engine/pull/8935) を参照してください。

この変更に伴い、エンジンは `font_pxrange` および `font_textureWidth` ユニフォームを設定しなくなり、`map()` ヘルパーがチャンクから削除されました。以前のリリースからコピーしたカスタムの `msdfPS` オーバーライドがこれらのユニフォームを参照している場合、それらの値が渡されなくなり(既定値の `0` となり、従来のスムージング計算でゼロ除算が発生します)、テキストが壊れたり表示されなくなったりします。

影響を受けるチャンク:

- `src/scene/shader-lib/glsl/chunks/common/frag/msdf.js`
- `src/scene/shader-lib/wgsl/chunks/common/frag/msdf.js`

**移行方法:** カスタムの `msdfPS` オーバーライドを最新のチャンクに合わせて更新してください。`font_pxrange`、`font_textureWidth`、`map()` への参照を削除し、新しいエッジ/アンチエイリアスのロジックを採用します。意図的なウェイト調整は、グローバルなしきい値のバイアスではなく、フォントごとの `font_sdfIntensity`(または `outlineThickness`)を使用してください。

---

### *Engine v2.16*

#### Gaussian Splat アクセサー関数の名称変更

gsplat シェーダーのアクセサー関数が、API の一貫性のために名称変更されました。すべての関数が `getXXX()` という命名パターンを使用するようになりました。

| 旧 | 新 |
| --- | --- |
| `readCenter(source)` | `getCenter()` |
| `readColor(source)` | `getColor()` |

**注意:** `getCenter()` は、他の関数が使用する共有データを読み込むため、`getRotation()`、`getScale()`、`getColor()` よりも先に呼び出す必要があります。`source` パラメーターは不要になりました。

影響を受けるチャンク:

- `src/scene/shader-lib/glsl/chunks/gsplat/vert/gsplat.js`
- `src/scene/shader-lib/wgsl/chunks/gsplat/vert/gsplat.js`

#### gsplatCustomizeVS チャンクの削除

`gsplatCustomizeVS` シェーダーチャンクは v2.16 で削除されました。これは v2.15 で `gsplatModifyVS` の導入に伴い非推奨となっていたものです。`gsplatCustomizeVS` を引き続き使用しているコードは、チャンクが削除されたという警告が表示されるようになります。

旧来の共分散ベースのヘルパー関数（`gsplatExtractSize`、`gsplatApplyUniformScale`、`gsplatMakeRound`）も `gsplatHelpers.js` から削除されました。

**移行方法:**

下記の v2.15 移行ガイドに記載されているとおり、`gsplatModifyVS` へ移行する必要があります。完全な移行手順については [v2.15 移行ガイド](#engine-v215) を参照してください。

---

### *Engine v2.15*

#### Gaussian Splat シェーダーのカスタマイズ

`gsplatCustomizeVS` シェーダーチャンクは非推奨となり、`gsplatModifyVS` に置き換えられました。新しいチャンクは、共分散行列の代わりに回転クォータニオンとスケールベクトルを使用する、より効率的な API を提供します。詳細は [PR #8246](https://github.com/playcanvas/engine/pull/8246) を参照してください。

| 旧 (`gsplatCustomizeVS`) | 新 (`gsplatModifyVS`) |
| --- | --- |
| `modifyCenter(inout vec3 center)` | `modifySplatCenter(inout vec3 center)` |
| `modifyCovariance(originalCenter, modifiedCenter, inout covA, inout covB)` | `modifySplatRotationScale(originalCenter, modifiedCenter, inout rotation, inout scale)` |
| `modifyColor(center, inout color)` | `modifySplatColor(center, inout color)` |

ヘルパー関数の変更:

| 旧 | 新 |
| --- | --- |
| `gsplatApplyUniformScale(covA, covB, scale)` | `scale *= factor`（直接乗算） |
| `gsplatExtractSize(covA, covB)` | `gsplatGetSizeFromScale(scale)` |
| `gsplatMakeRound(covA, covB, radius)` | `gsplatMakeSpherical(scale, radius)` |

**移行例 (GLSL):**

変更前:

```glsl
void modifyCenter(inout vec3 center) {
    center.y += 1.0;
}

void modifyCovariance(vec3 originalCenter, vec3 modifiedCenter, inout vec3 covA, inout vec3 covB) {
    gsplatApplyUniformScale(covA, covB, 2.0);
}

void modifyColor(vec3 center, inout vec4 color) {
    color.rgb *= 0.5;
}
```

変更後:

```glsl
void modifySplatCenter(inout vec3 center) {
    center.y += 1.0;
}

void modifySplatRotationScale(vec3 originalCenter, vec3 modifiedCenter, inout vec4 rotation, inout vec3 scale) {
    scale *= 2.0;
}

void modifySplatColor(vec3 center, inout vec4 color) {
    color.rgb *= 0.5;
}
```

**JavaScript での使用例:**

```javascript
// 変更前
gsplatMaterial.getShaderChunks(shaderLanguage).set('gsplatCustomizeVS', customShader);

// 変更後
gsplatMaterial.getShaderChunks(shaderLanguage).set('gsplatModifyVS', customShader);
```

---

### *Engine v2.7*

#### テクスチャ、ユニフォーム、頂点カラーの読み取り

マテリアルのテクスチャ、ユニフォーム、頂点カラーを読み取る `StandardMaterial` のチャンクは、WebGPU でネイティブの WGSL チャンクに対応する準備として、その読み取り方が変更されました。詳細は [PR #7487](https://github.com/playcanvas/engine/pull/7487) を参照してください。これらのチャンクをオーバーライドしている場合は、オーバーライドをエンジンの v2.7 版のチャンクに合わせて更新してください。

- よく変更されるチャンク:
  - `diffusePS`
  - `emissivePS`
  - `opacityPS`
- あまり変更されないチャンク:
  - `aoPS`
  - `clearCoatGlossPS`
  - `clearCoatNormalPS`
  - `clearCoatPS`
  - `glossPS`
  - `iorPS`
  - `iridescencePS`
  - `iridescenceThicknessPS`
  - `metalnessPS`
  - `normalMapPS`
  - `parallaxPS`
  - `sheenGlossPS`
  - `sheenPS`
  - `specularPS`
  - `specularityFactorPS`
  - `thicknessPS`
  - `transmissionPS`

これらのチャンクのチャンク API バージョンは変わっていないため、デバッグ版エンジンはこれらについて警告しません。下記の削除されたチャンクをオーバーライドした場合は警告します。

#### 削除されたチャンク

- `diffuseDetailMapPS` は削除され、その機能は `diffusePS` に移されました。`diffusePS` のオーバーライドに影響するのは、マテリアルがディフューズのディテールマップを使用している場合のみです。
- `aoDetailMapPS` は削除され、その機能は `aoPS` に移されました。`aoPS` のオーバーライドに影響するのは、マテリアルが AO のディテールマップを使用している場合のみです。
- `normalDetailMapPS` は削除され、その機能は `normalMapPS` に移されました。
- `normalXYPS` と `normalXYZPS` は削除され、その機能は `decodePS` に移されました。`normalMapPS` と `clearCoatNormalPS` はこれまでハードコードされたデコード関数を呼び出していましたが、他のチャンクと同様に、テクスチャのパラメーターで選択されるデコード関数を使用するようになりました。
- `lightmapDirPS` と `lightmapSinglePS` は削除され、単一の `lightmapPS` チャンクに置き換えられました。

---

### *Engine v2.6*

#### Internal engine chunks

The following vertex shader chunks were removed and replaced by a single `litMainVS` chunk:

- `endVS`
- `startVS`
- `baseVS`
- `viewNormalVS`
- `baseNineSlicedVS`

`lightmapDirAddPS` chunk has been removed, and its functionality integrated into `lightmapAddPS` chunk.

`TBNderivativePS` and `TBNObjectSpacePS` chunks were removed, and their functionality integrated into `TBNPS` chunk.

`startPS` chunk has been removed, and a replacement larger chunk will be added at a later stage.

`outputAlphaOpaquePS` and `outputAlphaPremulPS` chunks were merged into `outputAlphaPS` chunk.

`cubeMapProjectBoxPS` and `cubeMapProjectNonePS` chunks were merged into `cubeMapProjectPS` chunk.

`envMultiplyPS` and `envConstPS` were merged into `envProcPS` chunk.

`aoSpecOccSimplePS`, `aoSpecOccConstSimplePS`, `aoSpecOccPS` and `aoSpecOccConstPS` chunks were merged into `aoSpecOccPS` chunk.

`shadowSampleCoordPS` chunk has been removed, and its content is now part of `lightFunctionPS` chunk.

The following reflection related chunks had a slight change in how the texture decode function is provided. `$DECODE` is now `{reflectionDecode}` and `$DECODE_CUBEMAP` is now `{reflectionCubemapDecode}`. These chunks were affected:

- `reflectionEnvPS`
- `reflectionEnvHQPS`
- `reflectionCubePS`
- `reflectionSpherePS`

The following ambient lighting related chunks had been removed, and merged into a single `ambientPS` chunk:

- `ambientConstantPS`
- `ambientEnvPS`
- `ambientSHPS`

### *Engine v2.5*

The following chunks were removed and replaced by a single `fogPS` chunk:

- `fogExpPS`
- `fogExp2PS`
- `fogLinearPS`
- `fogNonePS`

The following chunks were removed and replaced by a single `gammaPS` chunk:

- `gamma1_0PS`
- `gamma2_2PS`

### *Engine v1.70*

| Chunk | Changes |
| ---   | ---     |
| `refractionDynamicPS` | <ul><li>Now accepts additional parameter `float dispersion`.</li></ul> |
| `refractionCubePS` | <ul><li>Now accepts additional parameter `float dispersion`.</li></ul> |

### *Engine v1.65*

In 1.62, global variables used to pass the values between the front end back end chunks were grouped into structures LitShaderArguments, IridescenceArgs, ClearcoatArgs and SheenArgs. Those were causing multiple compatibility issues on Android devices, and so in 1.65, these are being converted back to global variables. For example `litShaderArgs.albedo` is now `litArgs_albedo`.

These are the new global variables:

```glsl
// Surface albedo absorbance
vec3 litArgs_albedo;

// Transparency
float litArgs_opacity;

// Emission color
vec3 litArgs_emission;

// Normal direction in world space
vec3 litArgs_worldNormal;

// Ambient occlusion amount, range [0..1]
float litArgs_ao;

// Light map color
vec3 litArgs_lightmap;

// Light map direction
vec3 litArgs_lightmapDir;

// Surface metalness factor, range [0..1]
float litArgs_metalness;

// The f0 specularity factor
vec3 litArgs_specularity;

// Specularity intensity factor, range [0..1]
float litArgs_specularityFactor;

// The microfacet glossiness factor, range [0..1]
float litArgs_gloss;

// Glossiness of the sheen layer, range [0..1]
float litArgs_sheen_gloss;

// The color of the f0 specularity factor for the sheen layer
vec3 litArgs_sheen_specularity;

// Transmission factor (refraction), range [0..1]
float litArgs_transmission;

// Uniform thickness of medium, used by transmission, range [0..inf]
float litArgs_thickness;

// Index of refraction
float litArgs_ior;

// Iridescence effect intensity, range [0..1]
float litArgs_iridescence_intensity;

// Thickness of the iridescent microfilm layer, value is in nanometers, range [0..1000]
float litArgs_iridescence_thickness;

// The normal used for the clearcoat layer
vec3 litArgs_clearcoat_worldNormal;

// Intensity of the clearcoat layer, range [0..1]
float litArgs_clearcoat_specularity;

// Glossiness of clearcoat layer, range [0..1]
float litArgs_clearcoat_gloss;
```

These are the chunk that had their signature changed to accept individual members, instead of the whole structures:

- endPS
- metalnessModulatePS
- outputAlphaPS
- outputAlphaPremulPS
- fresnelSchlickPS
- iridescenceDiffractionPS
- lightmapAddPS
- lightmapDirAddPS
- refractionCubePS
- refractionDynamicPS

### *Engine v1.62*

PlayCanvasには、2つのシェーダーチャンクがあります。1つはシェーダーフロントエンドと呼ばれ、ライティングアルゴリズムに渡される引数の値を提供します。もう1つはシェーダーバックエンドと呼ばれ、またライティングアルゴリズムとも呼ばれます。

1.62では、これら2つの間に明確な区別を作成し、バックエンドに渡される値が事前に明確に定義され、自動生成されないようにします。これにより、ネイティブのマテリアルと同様に、ライティングコードとインターフェースすることができる完全にカスタム化されたシェーダーを作成できます。

その結果、ほとんどのバックエンドチャンクが変更され、分割に対応するようになりました。これは、カスタムバックエンドシェーダーチャンクがグローバル変数を使用するのではなく、ライティングバックエンドから渡された引数を使用するように移行する必要があることを意味します。

この変更により、クリアコートの特定のチャンクなど、いくつかのチャンクは不要になりました。これらの機能は、グローバル値に依存しなくなったため再利用できるようになりました。

#### Changes

このリリースでは、ほとんどのライト/フラグメント・チャンクが変更されています。これらのチャンクのほとんどは、グローバル変数に依存する代わりに、必要な各種の値を受け入れるようにシグネチャが変更されました。ただし、ほとんどのグローバル変数はシェーダー内で設定されています。この変更の例を示します。

```glsl
vec3 combineColor() {
    vec3 ret = vec3(0);
    ret = dAlbedo * dDiffuseLight;
    ...
}
```

は、次のように表されます。

```glsl
vec3 combineColor(vec3 albedo, vec3 sheenSpecularity, float clearcoatSpecularity) {
    vec3 ret = vec3(0);
    ret = albedo * dDiffuseLight;
    ...
}
```

1.62では、以前グローバル変数だったものが構造体にパックされ、これらの構造体が主要なLitShaderArgsに定義されます。LitShaderArgsは次のように定義されます。

```glsl
struct LitShaderArguments
{
    // 透明度
    float opacity;

    // ワールド空間での法線方向 
    vec3 worldNormal;

    // 表面の吸収率 
    vec3 albedo;

    // 透過係数（屈折度）, 範囲 [0..1] 
    float transmission;

    // 厚さ, 透過で使用, 範囲 [0..inf]
    float thickness;

    // f0 スペキュラリティ係数 
    vec3 specularity;

    // マイクロファセットの光沢係数 [0..1]
    float gloss;

    // 表面のメタリック係数 [0..1]
    float metalness;

    // スペキュラリティの強度係数 [0..1]
    float specularityFactor;

    // 環境遮蔽の量 [0..1]
    float ao;

    // 発光色
    vec3 emission;

    // ライトマップの色
    vec3 lightmap;

    // ライトマップの方向
    vec3 lightmapDir;

    // 虹彩効果拡張の引数
    IridescenceArgs iridescence;

    // クリアコート拡張の引数
    ClearcoatArgs clearcoat;

    // シーン拡張の引数
    SheenArgs sheen;
};
```

最後の3つの引数が私たちのシェーディングの拡張機能です。IridescenceArgsは次のように定義されます。

```glsl
struct IridescenceArgs
{
    // 虹彩効果の強度、範囲 [0..1]
    float intensity;

    // 虹彩薄膜層の厚さ、値はナノメートル単位、範囲 [0..1000]
    float thickness;
};
```

ClearcoatArgs:

```glsl
struct ClearcoatArgs
{
    // クリアコートレイヤーの強度、範囲  [0..1]
    float specularity;

    // クリアコートレイヤーの光沢度、範囲 [0..1]
    float gloss;

    // クリアコートレイヤーに使用される法線ベクトル 
    vec3 worldNormal;
};
```

SheenArgs:

```glsl
struct SheenArgs
{
    // Sheenレイヤーの光沢度 [0..1]
    float gloss;

    // Sheenレイヤーのf0スペキュラリティ係数の色 
    vec3 specularity;
};
```

| Chunk | Changes |
| --- | --- |
| `ambient(Constant/Env/SH)` | <ul><li> `dNormalW` を使用する代わりに、ワールド法線のvec3を受け入れます。</li></ul> |
| `aoDiffuseOcc` | <ul><li> `dAO` を使用する代わりに、AOのfloat値を受け入れます。</li></ul> |
| `aoSpec(Occ/OccConst/OccConstSimple/OccSimple)` | <ul><li> `dGlossiness` 、 `dAo` 、 `dNormalW` 、 `dViewDirW` を使用する代わりに、float形式のグロス（光沢度）、float形式のAO、vec3形式のワールド法線、およびvec3形式の視点方向を受け入れます。</li></ul> |
| `combine` | <ul><li> `dAlbedo` 、 `sSpecularity` 、 `ccSpecularity` を使用する代わりに、vec3形式のアルベド、シーンのスペキュラリティ（鏡面反射）、およびクリアコートのスペキュラリティ（鏡面反射）のfloat値を受け入れます。</li></ul> |
| `clusteredLight` | <ul><li>グローバル変数への依存は、ライトごとに初期化される  `dLightPosW` 、 `dLightDirW` 、 `dLightDirNormW` 、および  `dShadowCoord` のみに減少しています。</li></ul> |
| `clusteredLightShadow` | <ul><li> オムニライトの場合、 `dShadowCoord`  に依存する代わりにローカル変数を生成します。スポットライトの場合、以前の `dShadowCoord` を使用する代わりにシャドウ座標を受け入れます。</li></ul> |
| `combine` | <ul><li> `dAlbedo` 、 `sSpecularity` 、 `ccSpecularity` を使用する代わりに、vec3形式のアルベド、vec3形式のシーンのスペキュラリティ（鏡面反射）、およびfloat形式のクリアコートのスペキュラリティ（鏡面反射）を受け入れます。</li></ul> |
| `end` | <ul><li>アルベド、シーンのスペキュラリティ（鏡面反射）、クリアコートのスペキュラリティ（鏡面反射）を `litShaderArgs` を使用して結合し、`dEmission` に依存する代わりに `litShaderArgs.emission` を使用します。</li></ul> |
| `fallOff(InvSquared/Linear)` | <ul><li> `dLightDirW` を使用する代わりに、光の半径の float 値と光の方向の vec3 を受け入れます。</li></ul> |
| `fresnelSchlick` | <ul><li>`dGlossiness` 、 `dIridescenceFresnel` 、 `dIridescence` に依存する代わりに、グロス（光沢度）と `IridescenceArgs`（虹彩効果引数）を受け入れます。</li></ul> |
| `iridescenceDiffraction` | <ul><li> `dIridescenceThickness` を使用する代わりに、虹彩効果の厚さの float 値を受け入れます。</li></ul> |
| `lightDiffuseLambert` | <ul><li> `dNormalW` 、 `dViewDirW` 、 `dLightDirW` 、 `dLightDirNormW`  を使用する代わりに、vec3 形式のワールド法線、視点の方向、光の方向、正規化された光の方向を受け入れます。</li></ul> |
| `lightSheen` | <ul><li> `dNormalW` 、 `dViewDirW` 、 `dLightDirNormW` 、 `dGlossiness` に依存する代わりに、vec3 形式のハーフベクトル、ワールド法線、視点の方向、正規化された光の方向、およびグロス（光沢度）の float 値を受け入れます。</li></ul> |
| `lightSpecular(AnisoGGX/Blinn/Phong)` | <ul><li> `dReflDirW` 、 `dNormalW` 、 `dViewDirW` 、 `dGlossiness/ccGlossiness` 、 `dTBN`  に依存する代わりに、vec3 形式のリフレクション（反射）のためのハーフベクトル、Phong のみに使用される vec3 形式のリフレクション（反射）方向、vec3 形式のワールド法線、vec3 形式の視点方向、float 形式のグロス値（光沢度）、および TBN のための 3x3 マトリクスを引数として受け入れます。 </li></ul> |
| `lightmap(DirAdd/Add)` | <ul><li> `dLightMap` 、 `dLightmapDir` 、 `dNormalW` 、 `dViewDirW` 、 `dGlossiness` 、 `dVertexNormalW` 、 `dSpecularity`  に依存する代わりに、vec3 形式のライトマップ値、ライトマップ方向、ワールド法線、視点の方向、float 形式のグロス（光沢度）、vec3 形式のスペキュラリティ（鏡面反射）、読み書き可能な vec3 形式の正規化された光の方向、vec3 形式の幾何学的法線、および IridescenceArgs（虹彩効果引数）を引数として受け入れます。</li></ul> |
| `ltc` | <ul><li>もはや `dViewDirW` 、 `dNormalW` 、 `dGlossiness` 、 `dSpecularity` 、 `ccGlossiness` 、 `ccSpecularity` 、そして `dLightDirW` を使用せず、代わりにそれらの値が引数として渡されることに依存します。</li></ul> |
| `metalnessModulate` | <ul><li>チャンクによって更新される `LitShaderArguments` 構造体を受け入れます。 `dSpecularity` 、 `dMetalness` 、そして `dAlbedo` への依存を削除します。</li></ul> |
| `output(Alpha/AlphaPremul)` | <ul><li>`dAlpha` の代わりに、 `litShaderArgs.opacity` を使用します。</li></ul> |
| `reflDir(Aniso)` | <ul><li> `dGlossiness` 、`dViewDirW` 、`dNormalW` 、`dTBN` の代わりに、vec3形式のワールド法線、視点の方向、グロス値（光沢度）の浮動小数点値、そしてTBNの3x3マトリクスを引数として受け入れます。 </li></ul> |
| `reflection(CC/Cube/Env/EnvHQ/Sphere/SphereLow)` | <ul><li> `dReflDirW` / `ccReflDirW` や `dGlossiness` の代わりに、vec3形式のリフレクション（反射）方向と浮動小数点のグロス値（光沢度）を引数として受け入れます。</li></ul> |
| `reflectionSheen` | <ul><li> `dNormalW` 、`dViewDirW` 、`sGlossiness` の代わりに、vec3形式のワールド法線、視点の方向、浮動小数点の光沢度を引数として受け入れます。</li></ul> |
| `refraction(Cube/Dynamic)` | <ul><li> `dNormalW` 、`dAlbedo` 、 `dTransmission` 、 `dThickness` 、 `dGlossiness` 、`dSpecularity` の代わりに、vec3形式のワールド法線、浮動小数点の厚さと光沢度、vec3形式の反射率とアルベド、浮動小数点の透過率、そして `IridescenceArgs` を引数として受け入れます。また、虹彩効果の引数はフレネル関数へ渡されます。</li></ul> |
| `shadow(Common/Coord/CoordPerspZBuffer` | <ul><li> `dLightDirW` 、 `dLightPosW` 、 `dLightDirNormW` 、`dVertexNormalW` を使用する代わりに、vec3 形式の光の方向、光の位置、正規化された光の方向、および幾何学的な法線の順列を引数として受け入れます。この順列は、異なるシャドウ座標関数の要件によって異なります。</li></ul> |
| `shadow(EVSM/EVSMn/Standard/StandardGL2/VSM8)` | <ul><li>`dShadowCoord`を使用する代わりに、vec3シャドウサンプル座標を受け入れます</li></ul> |
| `spot` | <ul><li>`dLightDirNormW`を使用する代わりに、vec3で正規化された光の方向を受け入れます</li></ul> |
| `TBN(-/ObjectSpace/derivative/fast)` | <ul><li>`dTangentW`、`dBinormalW`、`dNormalW`を使用する代わりに、vec3接線、双接線、および法線を受け入れます。</li></ul> |

---

### Engine v1.60

| Chunk | Changes |
| ---   | ---     |
| `clearCoatGlossPS` | <ul><li>uniformの `material_clearCoatGlossiness` を `material_clearCoatGloss` に改名しました。</li></ul> |
| `glossPS`          | <ul><li>uniformの `material_glossiness` を `material_gloss` に改名しました。</li></ul> |
| `sheenGlossPS`     | <ul><li>uniformの `material_sheenGlossiness` を `material_sheenGloss` に改名しました。</li></ul> |

---

### Engine v1.57

1.57 では、ほぼすべてのフロントエンドチャンクが、シェーダーによって使用されるサンプラー の量を最小限に抑えるように変更されました。これはオプションの機能ですが、シェーダーが使用するサンプラーの量を減らすために、同じコーディングスタイルに従うことが推奨されます。以下のチャンクがその影響を受けます。

| Chunk  |
| --- |
| `aoPS` |
| `clearCoatPS` |
| `clearCoatGlossPS` |
| `clearCoatNormalPS` |
| `diffusePS` |
| `diffuseDetailMapPS` |
| `emissivePS` |
| `metalnessPS` |
| `normalMapPS` |
| `normalDetailMapPS` |
| `opacityPS` |
| `parallaxPS` |
| `sheenPS` |
| `sheenGlossPS` |
| `specularPS` |
| `specularityFactorPS` |
| `thicknessPS` |
| `transmissionPS` |

これは、カスタムフロントエンドチャンクでもサポートされており、チャンクが既存のマテリアルサンプラーをピギーバックしていることが前提です。あなたのチャンクでこの方法をサポートするために必要なことは、以下の通りです。

- チャンクからサンプラーユニフォーム宣言を削除してください。
- サンプラー名を `$SAMPLER` マクロで置き換えます。

以下に例を示します。

```glsl
uniform sampler2D texture_aoMap;
void getAO() {
    dAo = 1.0;

    #ifdef MAPTEXTURE
    dAo *= texture2DBias(texture_aoMap, $UV, textureBias).$CH;
    #endif

    #ifdef MAPVERTEX
    dAo *= saturate(vVertexColor.$VC);
    #endif
}
```

に変換されるでしょう。

```glsl
void getAO() {
    dAo = 1.0;

    #ifdef MAPTEXTURE
    dAo *= texture2DBias($SAMPLER, $UV, textureBias).$CH;
    #endif

    #ifdef MAPVERTEX
    dAo *= saturate(vVertexColor.$VC);
    #endif
}
```

これにより、エンジンは自動的に使用するサンプラーユニフォームを選択することができ、その結果、サンプラーの総数を減らすことができる可能性があります。しかし、これはフロントエンドチャンクにのみサポートされていることに注意してください。

---

### Engine v1.56

| Chunk | Changes |
| ---   | ---     |
| `combineXXXX` | <ul><li>combinePS を除くすべての combine チャンクが削除されました。</li><li>その代わり、 `combinePS` は少数のプリプロセッサー定義で制御されます。</li></ul> |
| `refractionPS` | <ul><li>2つの新しいチャンク、 `refractionCubePS` と `refractionDynamicPS` に分割されました。</li></ul> |
| `refractionCubePS` | <ul><li>以前の`refractionPS`は、屈折にキューブマップを使用することを前提としたものです。</li></ul> |
| `refractionDynamicPS` | <ul><li>新しいチャンクで、グラブパスを使用して動的な屈折をサポートし、カメラに`requestSceneColorMap(true);`を設定する必要があります。</li></ul> |
| `sheenPS` | <ul><li>布 (Fabric) のシーンを提供するための新しいチャンクです。</li></ul> |
| `sheenGlossPS` | <ul><li>布 (Fabric) の光沢度を提供するための新しいチャンクです。</li></ul> |
| `reflectionEnvHQPS` | <ul><li>高品質のスペキュラー環境マップを反射(Reflections)と屈折(Refractions)に提供するための新しいチャンクです。</li></ul> |
| `thicknessPS` | <ul><li>透明または屈折性 (Transmissive) として透明 (Transparent) /屈折性 (Refractive) のマテリアルの減衰色を変更する厚み (Thickness) を提供する新しいチャンクです。</li></ul> |
| `bakeDirLmEndPs` | <ul><li>`chunks-lightmapper.js`に移動しました（未使用）。</li></ul> |
| `bakeLmEndPS` | <ul><li>`chunks-lightmapper.js`に移動しました（未使用）。</li></ul> |

---

### Engine v1.55

| Chunk | Changes |
| --- | --- |
| `clearCoatNormalPS` | <ul><li>バックエンドでのworld CC reflectionの生成を控え、代わりに行います。</li><li>最終的なワールドスペース法線を正規化します。</li></ul> |
| `clusteredLightPS` | <ul><li>不要なコードを削除します。</li><li>`CLUSTER_XXX` マクロは `LIT_XXX` に名称変更されました。</li><li>各ライトがフレネルを計算します。</li></ul> |
| `combinePS` | <ul><li>他の組み合わせチャンクを置き換えるための新しいチャンクです。</li></ul> |
| `combineXXXX` | <ul><li>combineチャンクのバリエーションは非推奨となり、単一のチャンクに置き換えられました。</li></ul> |
| `diffusePS` | <ul><li>アルベドディテールに対するガンマ処理の修正</li></ul> |
| `diffuseDetailMapPS` | <ul><li>ベースアルベドと組み合わせる前にディテールマップをガンマ補正します。</li></ul> |
| `endPS` | <ul><li> `getEmission()` の呼び出しではなく、 `dEmissive` と組み合わせるようにエミッシブを統合します。</li><li> `CLEARCOAT` マクロは `LIT_CLEARCOAT` になりました。</li></ul> |
| `emissivePS` | <ul><li>他のフロントエンドコンポーネントとの整合性を図るために、値を返す代わりに `dEmission` をグローバルに設定します。</li></ul> |
| `fresnelSchlickPS` | <ul><li>フレネル効果が屈折率に反応するようになりました。</li><li>スペキュラリティのグローバル変更は行われず、ライトごとと環境に使用する値が返されるようになりました。</li></ul> |
| `lightmapSingleVert.js` | <ul><li>削除されました（未使用）。</li></ul> |
| `lightmapDirPS`, `lightmapSinglePS`| <ul><li>ライトマップ関数の名称を  `addLightMap()` ではなく  `getLightMap()` に変更しました。</li><li>  `dDiffuseLight` と `dSpecularLight` を直接更新する代わりに、 `dLightmap` と  `dLightmapDir` をグローバルに書き込むように実装を変更しました。</li><li>バックエンドはライトマップの統合を `lightmapAddPS` と `lightmapDirAddPS` で処理するようになりました。</li></ul>  |
| `lightmapAddPS`, `lightmapDirAddPS` | <ul><li>バックエンドから渡されるライトマップの値を追加するための新しいチャンクです。</li><li> `CLEARCOAT` マクロは `LIT_CLEARCOAT` に置き換えられました。</li></ul> |
| `lightSpecularAnisoGGXPS` | <ul><li> `CLEARCOAT` 定義が `LIT_CLEARCOAT` に置き換えられました。</li></ul> |
| `lightSpecularBlinnPS`, `lightSpecularPhongPS` | <ul><li>クリアコート用の`#define`を追加し、`antiAliasGlossiness()`の呼び出しを削除しました</li></ul> |
| `ltcPS` | <ul><li>`CLEARCOAT` マクロを `LIT_CLEARCOAT` に置き換えました。</li></ul> |
| `normalMapFastPS` | <ul><li>削除されました</li></ul> |
| `normalMapPS` | <ul><li>他のチャンクと同様に `MAPTEXTURE` #define を追加しました</li><li>最終的な法線を正規化しました</li><li>法線テクスチャが定義されていない場合、ジオメトリの法線から法線を計算します</li></ul> |
| `normalDetailMapPS` | <ul><li>`normalize` の2つの(ほとんど)不要な呼び出しを削除しました - 代わりに最終的な法線が正規化されます</li></ul> |
| `normalVertexPS` | <ul><li>チャンクを削除し、機能を `normalMapPS` フロントエンドチャンクに移動しました</li></ul> |
| `metalnessPS` | <ul><li>現在、フロントエンドでメタルネスを制御し、 `specularPS` の排他的な使用はありません。</li></ul> |
| `metalnessModulatePS` | <ul><li>メタルネスに関連してスペキュラーカラーとアルベドに基づいてスペキュラーカラーがどのように変調されるかを制御する新しいチャンク。 </li></ul> |
| `reflectionCC` | <ul><li>`CLEARCOAT` define を `LIT_CLEARCOAT` に置き換えました。</li></ul> |
| `specularAaNonePS`, `specularAaToksvigPS`, `specularAaToksvigFastPS` | <ul><li>削除されました</li></ul> |
| `startPS` | <ul><li>グローバル宣言を削除し、代わりに要求に応じて生成します</li><li>`CLEARCOAT` マクロを `LIT_CLEARCOAT` に置き換えました。</li></ul> |
| `specularPS` | <ul><li>スペキュラーカラーのみを提供し、メタルネスの変調は現在バックエンドで行われます。</li></ul> |
| `specularityFactorPS` | <ul><li>メタルネスワークフローのためのスペキュラー強度を制御する新しいチャンク。</li></ul> |

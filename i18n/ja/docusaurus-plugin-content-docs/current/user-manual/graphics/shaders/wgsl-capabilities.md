---
title: WGSL ケイパビリティ
description: "デバイス依存の任意の WGSL 機能：半精度型と WGSL 言語拡張、およびそれらの CAPS_* 定義。"
---

このページでは、デバイスのサポートに依存する任意の WGSL 機能について説明します。エンジンは各ケイパビリティを `device.supports*` フラグと対応する `CAPS_*` プリプロセッサー定義で公開し、必要に応じて `enable …;` / `requires …;` ディレクティブを生成される WGSL に注入します。これらの機能は頂点・フラグメント・コンピュートシェーダーにわたって利用できます。

### 半精度型 {#half-precision-types}

デバイスが16ビット浮動小数点演算をサポートしている場合（`device.supportsShaderF16`）、シェーダーはネイティブWGSL半精度型を使用してパフォーマンスを向上させ、メモリ帯域幅を削減できます：

| ネイティブWGSL型 | 説明 |
|------------------|------|
| `f16` | 16ビット浮動小数点スカラー |
| `vec2h`, `vec3h`, `vec4h` | 16ビット浮動小数点ベクトル |
| `mat2x2h`, `mat3x3h`, `mat4x4h` | 16ビット浮動小数点行列 |

PlayCanvasは、サポートされている場合はf16型に、そうでない場合はf32型に自動的に解決される型エイリアスを提供します：

| エイリアス | f16サポート時 | f16非サポート時 |
|-----------|---------------|-----------------|
| `half` | `f16` | `f32` |
| `half2` | `vec2<f16>` | `vec2f` |
| `half3` | `vec3<f16>` | `vec3f` |
| `half4` | `vec4<f16>` | `vec4f` |
| `half2x2` | `mat2x2<f16>` | `mat2x2f` |
| `half3x3` | `mat3x3<f16>` | `mat3x3f` |
| `half4x4` | `mat4x4<f16>` | `mat4x4f` |

これらのエイリアスは頂点シェーダーとフラグメントシェーダーに自動的に含まれます。コンピュートシェーダーの場合は、`#include "halfTypesCS"`で含めます。

使用例：

```wgsl
// 中間計算にhalf型を使用
var color: half3 = half3(1.0, 0.5, 0.0);
var intensity: half = half(0.8);
var result: half3 = color * intensity;

// 必要に応じてf32に変換（例：出力用）
output.color = vec4f(vec3f(result), 1.0);
```

:::note

`device.supportsShaderF16`がtrueの場合、エンジンは自動的に`enable f16;`ディレクティブを追加し、条件付きコンパイル用に`CAPS_SHADER_F16`を定義します。WGSLではf16とf32間の明示的な型変換が必要です。精度間の変換には`half3(vec3fValue)`や`vec3f(half3Value)`などのコンストラクターを使用してください。

:::

### 診断フィルター {#diagnostic-filters}

任意の WGSL ディレクティブがすべてデバイス依存というわけではありません。診断フィルターは拡張ではなく WGSL のコア機能であるため、`device.supports*` フラグや `CAPS_*` 定義は存在せず、エンジンもこれを一切注入しません。その結果、`derivative_uniformity` ルールは生成されるすべてのシェーダーで既定の深刻度 `error` のままになります。

このルールは、一様な制御フローで実行されることをコンパイラーが証明できない `dpdx` / `dpdy` / `fwidth`、`textureSample`、`textureSampleBias`、`textureSampleCompare` の呼び出しを拒否します。モジュールスコープのディレクティブでこれを緩められます。

```wgsl
diagnostic(off, derivative_uniformity);
```

:::warning

ブラウザーのサポート状況は不均一です。上記のモジュールスコープのディレクティブはどの環境でも解析されますが、`@diagnostic(…)` の属性形式は Safari（関数スコープと文スコープ）および Firefox（文スコープ）でシェーダー作成エラーになるため、出荷するコードでは使用できません。また、現時点でこのルールを実際に強制しているのは Chrome だけです。

:::

抑制された微分は正しい値ではなく不定値を返すため、これは最後の手段です。推奨される修正方法とブラウザーのサポート状況の一覧は [微分と一様な制御フロー](/user-manual/graphics/shaders/wgsl-specifics#derivatives-and-uniform-control-flow) を参照してください。

### WGSL 言語拡張 {#wgsl-language-extensions}

デバイス作成時に、エンジンは `navigator.gpu.wgslLanguageFeatures` を読み取り、任意の言語機能用に必要な `enable …;` および `requires …;` ディレクティブを生成される WGSL に付加します。シェーダー側では、対応する `CAPS_*` 定義（`Shader` 定義の `vertexDefines` / `fragmentDefines` / `cdefines` とマージ）で分岐できます。

- **`device.supportsShaderF16`**
  - **エンジンが注入:** `enable f16;`
  - **プリプロセッサー定義:** `CAPS_SHADER_F16`
  - **シェーダー段階:** 頂点、フラグメント、コンピュート
  - **説明:** 本ページの [半精度型](#half-precision-types) および、エンジンが付与する `half` / `half2` などのエイリアス
- **`device.supportsPrimitiveIndex`**
  - **エンジンが注入:** `enable primitive_index;`
  - **プリプロセッサー定義:** `CAPS_PRIMITIVE_INDEX`
  - **シェーダー段階:** フラグメント
  - **説明:** 簡略 API では、対応端末向けに `FragmentInput` の `primitiveIndex` およびグローバル `pcPrimitiveIndex`
- **`device.supportsDualSourceBlending`**
  - **エンジンが注入:** ブレンドステートが 2 つ目のソースを参照する係数を使用するフラグメントシェーダーバリアントに `enable dual_source_blending;`
  - **プリプロセッサー定義:** `CAPS_DUAL_SOURCE_BLENDING`
  - **シェーダー段階:** フラグメント
  - **説明:** ブレンド係数として使用できる 2 つ目のフラグメント出力を提供します。詳細は [デュアルソースブレンディング](/user-manual/graphics/advanced-rendering/dual-source-blending) を参照してください
- **`device.supportsSubgroups`**
  - **エンジンが注入:** `enable subgroups;`
  - **プリプロセッサー定義:** `CAPS_SUBGROUPS`
  - **シェーダー段階:** フラグメントとコンピュート
  - **説明:** サブグループ組み込み（`subgroupBroadcast` 等）。`device.supportsSubgroupUniformity` 専用の `requires` / `enable` は追加されず、subgroups 機能と合わせて扱う
- **`device.supportsSubgroupSizeControl`**
  - **エンジンが注入:** *なし* — `enable subgroups;` は `device.supportsSubgroups` のとき既に付与されます（本機能はこれに依存）。`@subgroup_size` を使う場合は `enable subgroup_size_control;` を自前の WGSL に記述してください
  - **プリプロセッサー定義:** `CAPS_SUBGROUP_SIZE_CONTROL`
  - **シェーダー段階:** コンピュート
  - **説明:** `@subgroup_size(N)` 属性でコンピュートのエントリポイントをサブグループサイズに固定します。`N` は `device.minSubgroupSize`…`device.maxSubgroupSize` の範囲内（いずれも読み取り専用）の2のべき乗です。指定しない場合はドライバーがサイズを選び、事前には分かりません。エンジンは能力の宣言のみで、`enable` は筆者が書く想定です。解説: [WebGPU 151-152](https://developer.chrome.com/blog/new-in-webgpu-151-152#subgroup-size)
- **`device.supportsSubgroupId`**
  - **エンジンが注入:** `requires subgroup_id;`
  - **プリプロセッサー定義:** `CAPS_SUBGROUP_ID`
  - **シェーダー段階:** その `Shader` 定義に応じ、エンジンが WGSL へコンパイルする段階（使用する各段階向けのモジュール）
  - **説明:** ワークグループ内の `subgroup_id` / `num_subgroups` 組み込み
- **`device.supportsLinearIndexing`**
  - **エンジンが注入:** `requires linear_indexing;`（**コンピュート** エントリのモジュールのみ。頂点・フラグメントには入れない）
  - **プリプロセッサー定義:** `CAPS_LINEAR_INDEXING`
  - **シェーダー段階:** コンピュート
  - **説明:** `global_invocation_index` / `workgroup_index`。解説: [WebGPU 147-148](https://developer.chrome.com/blog/new-in-webgpu-147-148#wgsl_linear_indexing_extension)
- **`device.supportsStorageTextureRead`**
  - **エンジンが注入:** *なし* — ストレージテクスチャを読む場合は、WGSL 内に `requires readonly_and_readwrite_storage_textures;` を自前で記述
  - **プリプロセッサー定義:** `CAPS_STORAGE_TEXTURE_READ`（デバイスがストレージテクスチャの読み取りに対応しているときに有効。コードパス分岐用）
  - **シェーダー段階:** 機能を使う場合にコンピュート
  - **説明:** エンジンは能力の宣言のみ。`requires` は必ず筆者が書く想定
- **`device.supportsUnrestrictedPointerParameters`**
  - **エンジンが注入:** `requires unrestricted_pointer_parameters;`
  - **プリプロセッサー定義:** `CAPS_UNRESTRICTED_POINTER_PARAMETERS`
  - **シェーダー段階:** 頂点・フラグメント・コンピュート
  - **説明:** `storage`・`uniform`・`workgroup` アドレス空間のポインターを関数の引数として渡せるようにします
- **`device.supportsPointerCompositeAccess`**
  - **エンジンが注入:** `requires pointer_composite_access;`
  - **プリプロセッサー定義:** `CAPS_POINTER_COMPOSITE_ACCESS`
  - **シェーダー段階:** 頂点・フラグメント・コンピュート
  - **説明:** 複合型へのポインターのデリファレンスの糖衣構文。`(*p).field` や `(*p)[i]` の代わりに `p.field` や `p[i]` と書けます
- **`device.supportsPacked4x8IntegerDotProduct`**
  - **エンジンが注入:** `requires packed_4x8_integer_dot_product;`
  - **プリプロセッサー定義:** `CAPS_PACKED_4X8_INTEGER_DOT_PRODUCT`
  - **シェーダー段階:** 頂点・フラグメント・コンピュート
  - **説明:** 8ビットパック整数の内積向け DP4a 系の組み込み関数（`dot4U8Packed`、`dot4I8Packed`、および `pack4x{I,U}8`、`pack4x{I,U}8Clamp`、`unpack4x{I,U}8` ヘルパー）を公開します。量子化推論や整数中心のコンピュートに有用
- **`device.supportsTextureAndSamplerLet`**
  - **エンジンが注入:** `requires texture_and_sampler_let;`
  - **プリプロセッサー定義:** `CAPS_TEXTURE_AND_SAMPLER_LET`
  - **シェーダー段階:** 頂点・フラグメント・コンピュート
  - **説明:** テクスチャ・サンプラー変数を `let` バインディングに代入できるようにします（バインドレス的な間接参照パターンへの準備）
- **`device.supportsAtomicVec2uMinMax`**
  - **エンジンが注入:** `enable atomic_vec2u_min_max;`
  - **プリプロセッサー定義:** `CAPS_ATOMIC_VEC2U_MIN_MAX`
  - **シェーダー段階:** 頂点・フラグメント・コンピュート
  - **説明:** ストレージバッファー内の`atomic<vec2u>`値に対する、64ビット符号なし整数のアトミックな最小値・最大値の操作を`atomicStoreMin`と`atomicStoreMax`で行います。下記の[64ビットのアトミックな最小値と最大値](#atomic-vec2u-min-max)を参照してください

使用例（コンピュート）— `CAPS_LINEAR_INDEXING` があるときは線形のワークグループ番号を使い、なければ従来の方法で求めます。

```wgsl
@compute @workgroup_size(64, 1, 1)
fn main(
    @builtin(global_invocation_id) global_id: vec3u,
    @builtin(num_workgroups) nwg: vec3u,
#ifdef CAPS_LINEAR_INDEXING
    @builtin(workgroup_index) flat_wg: u32,
#endif
) {
#ifdef CAPS_LINEAR_INDEXING
    let wg = flat_wg;
#else
    let wg = global_id.x; // 1D ディスパッチ; 2D/3D は必要に応じて拡張
#endif
    _ = wg;
}
```

使用例（コンピュート）— `CAPS_SUBGROUP_SIZE_CONTROL` があるときはサブグループサイズを固定し、なければドライバーに選ばせます。

```wgsl
#ifdef CAPS_SUBGROUP_SIZE_CONTROL
enable subgroup_size_control; // enable subgroups; はエンジンが既に注入
#endif

@compute @workgroup_size(64)
#ifdef CAPS_SUBGROUP_SIZE_CONTROL
@subgroup_size(32)            // device.minSubgroupSize..maxSubgroupSize 内の2のべき乗
#endif
fn main(@builtin(global_invocation_id) global_id: vec3u) {
    _ = global_id;
}
```

:::note

すべての `enable …;` ディレクティブは、モジュールスコープのあらゆる宣言より前に置く必要があります。エンジンは自身のディレクティブ（`enable subgroups;` など）をシェーダーソースの前に付加するため、`enable subgroup_size_control;` はチャンクの先頭、つまり `const`・`struct`・`var`・`fn` のいずれよりも前に記述してください。`enable` ディレクティブどうしの順序は問いません。

:::

### 64ビットのアトミックな最小値と最大値 {#atomic-vec2u-min-max}

`device.supportsAtomicVec2uMinMax`がtrueの場合、シェーダーは、ストレージバッファーに`atomic<vec2u>`値として格納した64ビット符号なし整数の最小値または最大値をアトミックに取れます。2つの成分で1つの64ビット値を表し、成分0が下位32ビット、成分1が上位32ビットを保持します。代表的な用途は、ソフトウェアラスタライズ用の可視性バッファーです。上位ビットに深度、下位ビットにIDを入れると、1回のアトミック操作で、ピクセルの最も近い深度と、そこに見えるもののIDの両方を保持できます。

この機能には次の制限があります。

- `atomic<vec2u>`に使える組み込み関数は`atomicStoreMin`と`atomicStoreMax`だけです。どちらも値を返しません。
- `atomicLoad`は使えません。値は、同じバッファーを`array<vec2u>`としてバインドする後続のパスで読み取るか、[CPUに読み戻して](/user-manual/graphics/shaders/compute-shaders#reading-data-back-to-cpu)ください。
- 値は`read_write`アクセスのストレージバッファーに置く必要があります。`atomic<vec2u>`は`workgroup`メモリには置けません。
- WebGPUの機能なので、WebGL2ではフラグは常にfalseです。[WebGPU 157-160](https://developer.chrome.com/blog/new-in-webgpu-157-160#64-bit-atomic)の概要を参照してください。

次のコンピュートシェーダーは、点を可視性バッファーに描画し、各ピクセルで最も近い点を残します。

```wgsl
uniform pointCount: u32;
uniform width: u32;
var<storage, read> points: array<vec4f>; // xy: ピクセル座標、z: 深度（大きいほど近い）
var<storage, read_write> visibility: array<atomic<vec2u>>;

@compute @workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
    let i = global_id.x;
    if (i >= uniform.pointCount) { return; }
    let p = points[i];
    let pixel = u32(p.y) * uniform.width + u32(p.x);
    // 深度を上位ビットに入れる。bitcastは負でないfloatの順序を保つ
    atomicStoreMax(&visibility[pixel], vec2u(i, bitcast<u32>(p.z)));
}
```

可視性バッファーは1ピクセルあたり8バイトの`StorageBuffer`で、`BUFFERUSAGE_COPY_DST`を指定して作成し、点を描画する前に`clear()`でクリアします。シェーダーは、[リバースZ](/user-manual/graphics/cameras/projection#reverse-z)の深度のように近い点ほど大きくなる深度で`atomicStoreMax`を使うので、クリアしたバッファーの0はどの点よりも遠くなります。後続のパスはバッファーを`var<storage, read> visibility: array<vec2u>;`として宣言し、ピクセルで最も近い点のインデックスを`visibility[pixel].x`から読み取ります。

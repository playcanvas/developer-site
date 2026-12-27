---
title: GLSL の詳細
description: GLSL の attribute、uniform、varying、バージョンのルール。PlayCanvas がリソースを接続し WGSL にトランスパイルできるようにします。
---

PlayCanvas Engineで使用される GLSL シェーダーは、特定の要件を満たす必要があります。これらの要件により、エンジンはシェーダーを正しく統合し、attributes、uniforms、varyings などの必要なリソースを確実に受け取れるようにします。これらの規則に従うことで、WebGPU で使用するために WGSL にトランスパイルする際に、わずかに異なる要件に対応できるようシェーダーを自動的に処理することもできます。

以下のセクションでは、PlayCanvas 用の GLSL シェーダーを作成する上での主要な側面を概説します。

:::note

`#version` はシェーダーソースに含めるべきではありません。PlayCanvas は、WebGL2 または WebGPU がターゲットになっているかどうかに基づいて、適切なバージョンディレクティブを自動的に追加します。

:::

### アトリビュート

アトリビュートは、頂点ごとの入力データを定義します。それらは以下の構文を使用して宣言する必要があります。

```glsl
attribute vec2 aUv0;
```

アトリビュート名は、[ShaderMaterial](/user-manual/graphics/shaders/) を作成する際に `attributes` プロパティで指定された名前と一致する必要があります。

:::note

`in` キーワード (GLSL 3.3+ で導入) はサポートされていません。

:::

### ユニフォーム {#uniforms}

ユニフォームは、エンジンからシェーダーにリソースを渡すために使用されます。それらは、数値およびテクスチャユニフォームに対して標準的な方法で宣言されます。

```glsl
uniform vec3 view_position;
```

エンジンはフォワードレンダリング時に[組み込みシェーダーユニフォーム](/user-manual/graphics/shaders/built-in-uniforms)の値を設定します。独自のユニフォームの値は、`material.setParameter()` などでアプリケーションから設定してください。

### ベアリアブル

ベアリアブルは、頂点シェーダーからフラグメントシェーダーに値を渡すために使用されます。それらは標準的な GLSL 構文を使用して宣言する必要があります。

```glsl
varying vec2 uv0;
```

:::note

`in`/`out` 構文 (GLSL 3.3+ で導入) はサポートされていません。

:::

### デュアルソースフラグメント出力

マテリアルのブレンドステートが 2 つ目のソースを参照する係数を使用する場合、1 つ目のカラーを `gl_FragColor` に、2 つ目のブレンド値を `pcFragColorSecondary` に書き込みます。WebGL 2 では、エンジンが `GL_EXT_blend_func_extended` を有効にし、両方の出力を自動的に宣言します。

ケイパビリティの検出、クロスプラットフォームのシェーダーコード、BlendState の設定については、[デュアルソースブレンディング](/user-manual/graphics/advanced-rendering/dual-source-blending) を参照してください。

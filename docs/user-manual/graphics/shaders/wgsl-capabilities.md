---
title: WGSL Capabilities
description: "Optional, device-gated WGSL features in PlayCanvas: half-precision types and WGSL language extensions, with their CAPS_* defines."
---

This page covers optional WGSL features that depend on device support. The engine advertises each capability through a `device.supports*` flag and a matching `CAPS_*` preprocessor define, and (where applicable) injects the required `enable …;` / `requires …;` directive into the generated WGSL. These features apply across vertex, fragment, and compute shaders.

### Half-Precision Types {#half-precision-types}

When the device supports 16-bit floating-point operations (`device.supportsShaderF16`), shaders can use native WGSL half-precision types for improved performance and reduced memory bandwidth:

| Native WGSL Type | Description |
|------------------|-------------|
| `f16` | 16-bit float scalar |
| `vec2h`, `vec3h`, `vec4h` | 16-bit float vectors |
| `mat2x2h`, `mat3x3h`, `mat4x4h` | 16-bit float matrices |

For convenience, PlayCanvas provides type aliases that automatically resolve to f16 types when supported, or fall back to f32 types when not:

| Alias | f16 Supported | f16 Not Supported |
|-------|---------------|-------------------|
| `half` | `f16` | `f32` |
| `half2` | `vec2<f16>` | `vec2f` |
| `half3` | `vec3<f16>` | `vec3f` |
| `half4` | `vec4<f16>` | `vec4f` |
| `half2x2` | `mat2x2<f16>` | `mat2x2f` |
| `half3x3` | `mat3x3<f16>` | `mat3x3f` |
| `half4x4` | `mat4x4<f16>` | `mat4x4f` |

These aliases are automatically included in vertex and fragment shaders. For compute shaders, include them with `#include "halfTypesCS"`.

Example usage:

```wgsl
// Use half types for intermediate calculations
var color: half3 = half3(1.0, 0.5, 0.0);
var intensity: half = half(0.8);
var result: half3 = color * intensity;

// Convert back to f32 when needed (e.g., for output)
output.color = vec4f(vec3f(result), 1.0);
```

:::note

When `device.supportsShaderF16` is true, the engine automatically adds the `enable f16;` directive and defines `CAPS_SHADER_F16` for conditional compilation. WGSL requires explicit type conversions between f16 and f32—use constructors like `half3(vec3fValue)` or `vec3f(half3Value)` to convert between precisions.

:::

### Diagnostic Filters {#diagnostic-filters}

Not every optional WGSL directive is device-gated. Diagnostic filters are core WGSL rather than an extension, so there is no `device.supports*` flag or `CAPS_*` define for them, and the engine injects none of them - which leaves the `derivative_uniformity` rule at its default severity of `error` in every generated shader.

That rule rejects `dpdx` / `dpdy` / `fwidth`, `textureSample`, `textureSampleBias` and `textureSampleCompare` calls that the compiler cannot prove run in uniform control flow. A module-scope directive relaxes it:

```wgsl
diagnostic(off, derivative_uniformity);
```

:::warning

Browser support is uneven. The module-scope directive above parses everywhere, but the `@diagnostic(…)` attribute form is a shader-creation error on Safari (function and statement scope) and on Firefox (statement scope), so it is not safe to ship. Chrome is also currently the only implementation that enforces the rule at all.

:::

Because a suppressed derivative returns an indeterminate value rather than a correct one, this is a last resort. See [Derivatives and Uniform Control Flow](/user-manual/graphics/shaders/wgsl-specifics#derivatives-and-uniform-control-flow) for the preferred fixes and the full browser support matrix.

### WGSL language extensions {#wgsl-language-extensions}

At device creation, the engine reads `navigator.gpu.wgslLanguageFeatures` and adds the necessary `enable …;` and `requires …;` directives to generated WGSL so shaders can use optional language features. Your shader source can branch on the matching `CAPS_*` defines (merged with your own `vertexDefines`, `fragmentDefines`, and `cdefines` on the `Shader` definition, where applicable).

- **`device.supportsShaderF16`**
  - **Engine injects:** `enable f16;`
  - **Preprocessor define:** `CAPS_SHADER_F16`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** [Half-precision types](#half-precision-types) on this page, plus the engine’s `half` / `half2` / … aliases
- **`device.supportsPrimitiveIndex`**
  - **Engine injects:** `enable primitive_index;`
  - **Preprocessor define:** `CAPS_PRIMITIVE_INDEX`
  - **Shader stages:** fragment
  - **Details:** Simplified API exposes `primitiveIndex` on `FragmentInput` and the global `pcPrimitiveIndex` when the device supports the feature
- **`device.supportsDualSourceBlending`**
  - **Engine injects:** `enable dual_source_blending;` for fragment shader variants whose blend state uses a secondary source factor
  - **Preprocessor define:** `CAPS_DUAL_SOURCE_BLENDING`
  - **Shader stages:** fragment
  - **Details:** Provides a second fragment output for use as a blend factor; see [Dual-Source Blending](/user-manual/graphics/advanced-rendering/dual-source-blending)
- **`device.supportsSubgroups`**
  - **Engine injects:** `enable subgroups;`
  - **Preprocessor define:** `CAPS_SUBGROUPS`
  - **Shader stages:** fragment and compute
  - **Details:** Subgroup builtins (`subgroupBroadcast`, `subgroupAdd`, …). `device.supportsSubgroupUniformity` does not add a separate `requires` or `enable` line; the driver uses it together with the subgroups feature
- **`device.supportsSubgroupSizeControl`**
  - **Engine injects:** *(none)* — `enable subgroups;` is already added when `device.supportsSubgroups` (a dependency of this feature); add `enable subgroup_size_control;` in your own WGSL when you use `@subgroup_size`
  - **Preprocessor define:** `CAPS_SUBGROUP_SIZE_CONTROL`
  - **Shader stages:** compute
  - **Details:** Pin a compute entry point to a fixed subgroup size with the `@subgroup_size(N)` attribute, where `N` is a power of two within the `device.minSubgroupSize`…`device.maxSubgroupSize` range (both read-only). Without it, the driver picks the size and it is not known ahead of time. The engine only advertises the capability; the `enable` line is author-written so usage stays explicit. See the [WebGPU 151-152](https://developer.chrome.com/blog/new-in-webgpu-151-152#subgroup-size) overview
- **`device.supportsSubgroupId`**
  - **Engine injects:** `requires subgroup_id;`
  - **Preprocessor define:** `CAPS_SUBGROUP_ID`
  - **Shader stages:** whatever stages the engine compiles that shader module to as WGSL (typically all relevant stages in your `Shader` definition)
  - **Details:** `subgroup_id` and `num_subgroups` built-ins in workgroups
- **`device.supportsLinearIndexing`**
  - **Engine injects:** `requires linear_indexing;` (compute **module** entries only, not vertex/fragment)
  - **Preprocessor define:** `CAPS_LINEAR_INDEXING`
  - **Shader stages:** compute
  - **Details:** `global_invocation_index` and `workgroup_index`; see the [WebGPU 147-148](https://developer.chrome.com/blog/new-in-webgpu-147-148#wgsl_linear_indexing_extension) overview
- **`device.supportsStorageTextureRead`**
  - **Engine injects:** *(none)* — add `requires readonly_and_readwrite_storage_textures;` in your own WGSL if you read from storage textures
  - **Preprocessor define:** `CAPS_STORAGE_TEXTURE_READ` (set when the device can load from storage textures; use to share code paths)
  - **Shader stages:** compute, when you use the feature
  - **Details:** The engine only advertises the capability; the `requires` line is author-written so usage stays explicit
- **`device.supportsUnrestrictedPointerParameters`**
  - **Engine injects:** `requires unrestricted_pointer_parameters;`
  - **Preprocessor define:** `CAPS_UNRESTRICTED_POINTER_PARAMETERS`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** Allows passing pointers in the `storage`, `uniform`, and `workgroup` address spaces as function arguments
- **`device.supportsPointerCompositeAccess`**
  - **Engine injects:** `requires pointer_composite_access;`
  - **Preprocessor define:** `CAPS_POINTER_COMPOSITE_ACCESS`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** Syntactic sugar for dereferencing pointers to composite types — write `p.field` and `p[i]` instead of `(*p).field` and `(*p)[i]`
- **`device.supportsPacked4x8IntegerDotProduct`**
  - **Engine injects:** `requires packed_4x8_integer_dot_product;`
  - **Preprocessor define:** `CAPS_PACKED_4X8_INTEGER_DOT_PRODUCT`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** Exposes the DP4a-family built-ins (`dot4U8Packed`, `dot4I8Packed`, and the `pack4x{I,U}8`, `pack4x{I,U}8Clamp`, `unpack4x{I,U}8` helpers) for 8-bit packed integer dot products; useful for quantized inference and integer-heavy compute
- **`device.supportsTextureAndSamplerLet`**
  - **Engine injects:** `requires texture_and_sampler_let;`
  - **Preprocessor define:** `CAPS_TEXTURE_AND_SAMPLER_LET`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** Allows assigning texture and sampler variables to `let` bindings (preparation for bindless-style indirection patterns)
- **`device.supportsAtomicVec2uMinMax`**
  - **Engine injects:** `enable atomic_vec2u_min_max;`
  - **Preprocessor define:** `CAPS_ATOMIC_VEC2U_MIN_MAX`
  - **Shader stages:** vertex, fragment, and compute
  - **Details:** 64-bit unsigned atomic minimum and maximum on `atomic<vec2u>` values in storage buffers, with `atomicStoreMin` and `atomicStoreMax`; see [64-bit Atomic Minimum and Maximum](#atomic-vec2u-min-max) below

Example (compute) — use a linear workgroup index when `CAPS_LINEAR_INDEXING` is set, otherwise fall back to manual layout math:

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
    let wg = global_id.x; // 1D dispatch; extend for 2D/3D as needed
#endif
    _ = wg;
}
```

Example (compute) — pin the subgroup size when `CAPS_SUBGROUP_SIZE_CONTROL` is set, otherwise let the driver choose:

```wgsl
#ifdef CAPS_SUBGROUP_SIZE_CONTROL
enable subgroup_size_control; // enable subgroups; is already injected by the engine
#endif

@compute @workgroup_size(64)
#ifdef CAPS_SUBGROUP_SIZE_CONTROL
@subgroup_size(32)            // power of two within device.minSubgroupSize..maxSubgroupSize
#endif
fn main(@builtin(global_invocation_id) global_id: vec3u) {
    _ = global_id;
}
```

:::note

All `enable …;` directives must precede every module-scope declaration. The engine prepends its own directives (such as `enable subgroups;`) ahead of your shader source, so place your `enable subgroup_size_control;` at the very top of the chunk — before any `const`, `struct`, `var`, or `fn`. The order among the `enable` directives themselves does not matter.

:::

### 64-bit Atomic Minimum and Maximum {#atomic-vec2u-min-max}

When `device.supportsAtomicVec2uMinMax` is true, shaders can take the atomic minimum or maximum of 64-bit unsigned integers, stored as `atomic<vec2u>` values in a storage buffer. The two components form one 64-bit value: component 0 holds the least significant 32 bits, and component 1 the most significant 32 bits. A typical use is a visibility buffer for software rasterization. With the depth in the most significant bits and an ID in the least significant bits, one atomic operation keeps both the nearest depth at a pixel and the ID of what is there.

The feature has these limits:

- `atomicStoreMin` and `atomicStoreMax` are the only built-in functions that work on `atomic<vec2u>`. They don't return a value.
- `atomicLoad` isn't available. Read the values in a later pass, which binds the same buffer as `array<vec2u>`, or [read the buffer back to the CPU](/user-manual/graphics/shaders/compute-shaders#reading-data-back-to-cpu).
- The values must be in a storage buffer with `read_write` access. `atomic<vec2u>` isn't allowed in `workgroup` memory.
- It's a WebGPU feature, so the flag is always false on WebGL2. See the [WebGPU 157-160](https://developer.chrome.com/blog/new-in-webgpu-157-160#64-bit-atomic) overview.

This compute shader draws points into a visibility buffer, keeping the nearest point at each pixel:

```wgsl
uniform pointCount: u32;
uniform width: u32;
var<storage, read> points: array<vec4f>; // xy: pixel coordinates, z: depth, larger is nearer
var<storage, read_write> visibility: array<atomic<vec2u>>;

@compute @workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
    let i = global_id.x;
    if (i >= uniform.pointCount) { return; }
    let p = points[i];
    let pixel = u32(p.y) * uniform.width + u32(p.x);
    // the depth goes in the most significant bits; bitcast keeps the order of non-negative floats
    atomicStoreMax(&visibility[pixel], vec2u(i, bitcast<u32>(p.z)));
}
```

The visibility buffer is a `StorageBuffer` of 8 bytes per pixel, created with `BUFFERUSAGE_COPY_DST` and cleared with `clear()` before the points are drawn. The shader uses `atomicStoreMax` with a depth that is larger for nearer points, such as a [reversed depth](/user-manual/graphics/cameras/projection#reverse-z), so the zeros of the cleared buffer are farther than any point. A later pass declares the buffer as `var<storage, read> visibility: array<vec2u>;` and reads the index of the nearest point at a pixel from `visibility[pixel].x`.

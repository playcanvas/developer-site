---
title: サポートされているブラウザー
description: PlayCanvasに必要な最小ブラウザーバージョン。Chrome、Safari、Firefox、Edge、Opera、およびWebGL 2.0とWebGPUのサポートについて説明します。
---

PlayCanvas Engineは、[WebGL 2.0](https://en.wikipedia.org/wiki/WebGL#WebGL_2)と、[ビルドターゲット](#build-target)で説明するJavaScriptの機能をサポートするブラウザーが必要です。最小ブラウザーバージョンは以下の通りです:

| ブラウザー                                    | バージョン | Win | macOS | Linux | Chrome OS | Android | iOS |
| ------------------------------------------- | ---------- | --- | ----- | ----- | --------- | ------- | --- |
| [Chrome](https://www.google.com/chrome/)    | 85+        | ✔️  | ✔️    | ✔️    | ✔️        | ✔️      | ✔️  |
| [Safari](https://www.apple.com/safari/)     | 15+        |     | ✔️    |       |           |         | ✔️  |
| [Firefox](https://www.mozilla.org/firefox/) | 79+        | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |
| [Edge](https://www.microsoft.com/edge)      | 85+        | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |
| [Opera](https://www.opera.com/)             | 71+        | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |

iOSとiPadOSでは、Chrome、Firefox、Edge、OperaもSafariと同じブラウザーエンジンであるWebKit上に構築されているため、iOSまたはiPadOS 15以降が必要です。Opera for Androidはデスクトップ版Operaとは別のバージョン番号を使用しており、バージョン60以降が必要です。

バンドルされた[SOG](../gaussian-splatting/formats/sog.md)ファイル（`.sog`）はZIPアーカイブです。SOGを自分でZIP化した場合など、中身がZIP圧縮されているファイルを読み込むには、ChromeまたはEdge 103以降、Firefox 113以降、Opera 89以降（Androidでは71以降）、Safari 16.4以降のいずれかが必要です。これは、エンジンが展開に[`DecompressionStream`](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream)を使用するためです。SuperSplatやSplatTransformで作成した`.sog`ファイルはZIP圧縮を使用していないため、影響を受けません。

:::tip

最高のパフォーマンスと[WebGPU](#webgpu)などの新機能へのアクセスのために、最新のブラウザーを使用することをお勧めします。

:::

## WebGPU

WebGPUのサポートはベータ版ではなくなりました。エンジンのバージョン2.8.0以降、エンジンに組み込まれたシェーダーには、2つの例外を除いてWGSL版があります。WGSLはWebGPUで使われるシェーディング言語です。例外は、ライトクッキーと、オムニライトおよびスポットライトのPCSS (Percentage-Closer Soft Shadows) です。[クラスタードライティング](../graphics/lighting/clustered-lighting.md)がオフの場合、どちらもWebGL 2.0が必要です。

EngineはデフォルトでWebGL 2.0を使用してレンダリングします。アプリケーションは、[`createGraphicsDevice`](https://api.playcanvas.com/engine/functions/createGraphicsDevice.html)でグラフィックスデバイスを作成する際に、代わりに[WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)を要求できます。WebGPUが利用できない場合、EngineはWebGL 2.0にフォールバックします。エディターでは、プロジェクトの[Device & API](../editor/interface/settings/rendering.md#device-and-api)設定で**Enable WebGPU**をオンにします。

WebGPUは以下で利用できます：

* **Chrome**：Windows、macOS、ChromeOSでは113以降、Androidでは121以降、Linuxでは144以降
* **Edge**：WindowsとmacOSでは113以降、Linuxでは144以降
* **Safari**：iOS、iPadOSと、macOS 26以降では、26以降。それより前のmacOSでは、Safari 26でもWebGPUは有効になりません
* **Firefox**：Windowsでは141以降、Apple Silicon搭載のmacOSでは147以降
* **Opera**：WindowsとmacOSでは99以降、Linuxでは128以降、Androidでは81以降

LinuxとAndroidには、さらに次の要件があります：

* **Linux**：Intel Gen12以降のGPUが必要です。ChromeとEdgeの147以降は、Wayland上のNVIDIA GPU（ドライバーバージョン535.183.01以降）にも対応しています。
* **Android**：Android 12以降と、ARM、Qualcomm、IntelのいずれかのGPUが必要です。Chrome 139以降は、Android 16以降のImagination GPUにも対応しています。

ブラウザーのWebGPU対応は現在も拡大しているため、最新の対応状況は[Can I use](https://caniuse.com/webgpu)と[WebGPUの実装状況](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status)で確認してください。

## ブラウザーサポートの確認 {#checking-browser-support}

お使いのブラウザーがWebGL 2.0をサポートしているか確認するには、[webglreport.com](https://webglreport.com/?v=2)にアクセスしてください。WebGPUについては、[webgpureport.org](https://webgpureport.org/)で確認できます。🎉

## ビルドターゲット {#build-target}

PlayCanvas EngineはES2020 JavaScriptをターゲットとしてビルドされており、リリース版のESモジュールビルドではES2022のクラスフィールドも使用しています。また、エンジンはES2021の`WeakRef`と`AggregateError`も使用しており、これらに対応していないブラウザー向けの代替処理はありません。上記のChrome、Edge、Firefox、Operaの最小バージョンは、WebGL 2.0ではなく、これらのJavaScriptの機能によって決まります。これより古いバージョンのブラウザーは、WebGL 2.0をサポートしていても、エンジンを読み込めないか、エラーが発生することがあります。

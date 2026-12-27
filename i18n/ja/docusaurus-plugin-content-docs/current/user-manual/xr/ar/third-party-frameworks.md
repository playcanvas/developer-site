---
title: サードパーティのフレームワーク
description: "iPhoneやiPadのSafariなど、WebXRのないブラウザーで、PlayCanvasと連携するサードパーティのWeb ARフレームワークを使ってARを実現する方法を説明します。対象はZappar Universal AR、Blippar WebAR SDK、8th Wallです。"
---

iPhoneとiPadでは、Safariを含むどのブラウザーもWebXRのARに対応していないため、エンジンはそこでARセッションを開始できません。この穴を埋めるのが、サードパーティのWeb ARフレームワークです。これらのフレームワークは、JavaScriptとWebAssemblyを使ってカメラの画像から周囲の世界を自らトラッキングし、その結果でPlayCanvasのカメラを動かします。そのため、Safariやその他のモバイルブラウザーで動作します。ほとんどのフレームワークは、顔のトラッキングなど、WebXRにはないトラッキングも提供しています。

これらのフレームワークは他社の製品で、それぞれに独自のライセンスと価格、独自のシーンのセットアップ方法があります。`app.xr`は使わないため、[AR](/user-manual/xr/ar/)セクションの他のページの内容は当てはまりません。

## Zappar Universal AR {#zappar-universal-ar}

[ZapparのUniversal AR SDK](https://zap.works/universal-ar/playcanvas/)には、PlayCanvas用のパッケージ`@zappar/zappar-playcanvas`があり、そのバージョン2がエンジン2で動作します。PlayCanvas用のテンプレートは、次のものに対応しています。

- **画像トラッキング。** 印刷された画像をトラッキングします。
- **フェイストラッキング。** ユーザーの顔をトラッキングします。
- **インスタントワールドトラッキング。** 先に部屋をスキャンしなくても、ユーザーの前にコンテンツを配置できます。

Zapparの[Getting Started with PlayCanvas](https://docs.zap.works/universal-ar/playcanvas/getting-started/)ガイドでは、エディターでプロジェクトをセットアップします。

## Blippar WebAR SDK {#blippar-webar-sdk}

[Blippar WebAR SDK](https://docs.blippar.com/webar-sdk/integrations/playcanvas-integration)のドキュメントには、PlayCanvasとの連携方法が記載されています。床やテーブルの上にコンテンツを置くためのサーフェストラッキングと、画像を対象とするマーカートラッキングに対応しています。

## 8th Wall {#8th-wall}

8th Wallのホスティングプラットフォームは、2026年2月に新規登録と編集の受け付けを終了しました。ホストされているプロジェクトは、2027年2月まで公開されたままです。8th Wallのトラッキングエンジンは現在[セルフホストできるようになっており](https://8thwall.org/)、それを中心としたオープンソースのフレームワークも用意されています。どちらにも、引き続きPlayCanvasとの連携機能が含まれています。8th Wallの[PlayCanvasガイド](https://8thwall.org/docs/api/engine/playcanvas/getting-started)はこの変更より前に書かれたもので、提供を終了した8th Wallのコンソールを前提としているため、内容を読み替える必要があります。

## WebXRとフレームワークの併用 {#combining-webxr-and-a-framework}

WebXRのARは無料でブラウザーに組み込まれており、デバイスが対応していれば、このセクションのすべての機能を利用できます。フレームワークを使えば、iPhoneやiPadにもARを届けられます。1つのアプリケーションで両方を使うこともできます。`app.xr.isAvailable(XRTYPE_AR)`を確認し、`true`であればWebXRのセッションを開始し、そうでなければフレームワークにフォールバックします。両者はカメラのセットアップ方法が異なるため、コンテンツを配置するコードは、周囲の世界をトラッキングするコードと分けておいてください。

## 関連情報 {#see-also}

- [AR](/user-manual/xr/ar/) - WebXRによるAR
- [プラットフォーム](/user-manual/xr/platforms/) - WebXRに対応したデバイスとブラウザー

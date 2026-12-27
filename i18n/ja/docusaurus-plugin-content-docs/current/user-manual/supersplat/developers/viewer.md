---
title: SuperSplat Viewer
description: "SuperSplatのシーンページを動かしているオープンソースのウェブビューアー — 自分のサイトやアプリに埋め込んだり、自分でホストしたりできます。"
---

**SuperSplat Viewer**は、superspl.atのすべての[シーンページ](/user-manual/supersplat/viewing/scene-page)をレンダリングする、オープンソースのウェブビューアーです。スプラットと設定JSONドキュメントを受け取り、インタラクティブな3D体験に変換します。オービット・フライ・ウォークの各カメラモード、注釈、カメラアニメーション、ポストエフェクト、ウォーカブルなシーン向けのコリジョン、WebXR対応デバイスでのVRとARに対応しています。

ビューアーはMITライセンスの下で[GitHubでオープンソース](https://github.com/playcanvas/supersplat-viewer)であり、npmで[`@playcanvas/supersplat-viewer`](https://www.npmjs.com/package/@playcanvas/supersplat-viewer)として配布されています。

![SuperSplat Viewerを埋め込んだブログ記事](/img/user-manual/supersplat/developers/embed-example.webp)

## ビューアーの使い方

シーンページ、埋め込み、Editorからエクスポートしたビューアーのどこで動いていても、訪問者には同じビューアーが表示されます。

- [ビューアーの操作](/user-manual/supersplat/viewing/controls) — ツールバー、カメラモード、コントロール・設定・情報の各パネル、キーボードショートカット、注釈
- [VRとARでの表示](/user-manual/supersplat/viewing/xr) — セッションの開始、テレポート、つかんでの移動とスケール変更、ARでのスプラットの配置、ハンドメニュー

## ビューアーを直接使うとき

superspl.atの公開[シーンページ](/user-manual/supersplat/viewing/scene-page)は、通常スプラットを共有する最も簡単な方法です。ビューアーを直接使う場合は次のようなニーズがあるときです：

- **superspl.atのクロームのないページが欲しい。** 自分のウェブサイト、アプリ、プロダクトに、自前のUIで囲んでビューアーを埋め込みたい。
- **ビューアーの設定方法を完全に制御したい。** 設定、コンテンツ、スカイボックス、ポスター画像、コリジョンを、URLパラメーター、自前の`settings.json`、またはコードで上書きしたい。
- **自分のコードから制御したい。** 自分のウェブアプリ内でビューアーを作成し、再生、カメラ、注釈、フルスクリーン、XRを操作したり、組み込みUIを独自のものに置き換えたりしたい。
- **自己完結型でオフラインフレンドリーなバンドルが欲しい。** [EditorのHTMLエクスポート](/user-manual/supersplat/developers/self-hosting)を使って、スプラットと一緒に単一ファイルのビューアーを配布する。
- **superspl.atからの独立性が欲しい。** 自分のインフラでビューアーをセルフホストし、ランタイムでPlayCanvasサーバーへリクエストしないようにする。

## 利用方法

| 形態 | 使うべき場面 |
|------|----------|
| **superspl.atからの埋め込み** | スプラットがsuperspl.atで公開されていて、`<iframe>`で十分なとき。シーンページの[Embedダイアログ](/user-manual/supersplat/viewing/scene-page#embed-dialog)を使います。 |
| **EditorからのHTMLエクスポート** | メール送信、USB配布、GitHub Pagesでのホスティングが可能な、自己完結型の`.html`（またはビューアーとスプラットをまとめた`.zip`）が欲しいとき。[ビューアーのセルフホスティング](/user-manual/supersplat/developers/self-hosting)を参照してください。 |
| **npmのビルド済みビューアー** | ビューアーのファイルを自分で配信し、URLパラメーターで各ページにスプラットと`settings.json`を指定したいとき。[ビューアーの埋め込み](/user-manual/supersplat/developers/embedding#hosting-the-prebuilt-viewer)を参照してください。 |
| **`renderViewerHtml`** | サーバーやビルドが、アセットのURLと設定を埋め込んだビューアーのページを生成するとき。[ビューアーの埋め込み](/user-manual/supersplat/developers/embedding#generating-a-page)を参照してください。 |
| **`createViewer`** | 自分のウェブアプリがページを管理し、ビューアーの作成・制御・破棄を自ら行うとき。[ビューアーAPI](/user-manual/supersplat/developers/viewer-api)を参照してください。 |

どの形態も同じ[Experience Settings](/user-manual/supersplat/developers/experience-settings) JSONを読みますので、[Studio](/user-manual/supersplat/studio/)で作成した内容はそのまま反映されます。

## 関連項目

- [ビューアーの操作](/user-manual/supersplat/viewing/controls) — 訪問者がシーンをナビゲートする方法
- [VRとARでの表示](/user-manual/supersplat/viewing/xr) — ヘッドセットとスマートフォンでのAR
- [Embedding](/user-manual/supersplat/developers/embedding) — npmパッケージ、URLパラメーター、生成されるページ、settings.json
- [ビューアーAPI](/user-manual/supersplat/developers/viewer-api) — `createViewer`とコードからのビューアーの制御
- [Self-Hosting](/user-manual/supersplat/developers/self-hosting) — Editorから単一ファイルのHTMLビューアーをエクスポートする
- [Experience Settings](/user-manual/supersplat/developers/experience-settings) — ビューアーを駆動するJSONコントラクト

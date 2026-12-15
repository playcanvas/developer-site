---
title: SuperSplat Editor
description: "SuperSplat Editor：3D Gaussian Splatをクリーンアップ、最適化、アニメーション化するためのオープンソースのブラウザーベースエディター。"
---

[SuperSplat Editor](https://superspl.at/editor)は、[SuperSplatプラットフォーム](../)の中核をなすオープンソースのブラウザーベースエディターです。生のスプラットキャプチャをクリーンアップしたり、浮遊物をトリミングしたり、シーンをクロップしたり、色を補正したり、カメラアニメーションを作成したり、完成したスプラットを共有できる状態に公開したりするためのツールです。EditorはMITライセンスの下で[GitHubでオープンソース](https://github.com/playcanvas/supersplat)であり、完全にブラウザー内で動作します — あなたが公開を選ぶまで何もアップロードされません。

スプラットがすでにクリーンな場合は、Editorを使わずに[直接アップロード](/user-manual/supersplat/publishing/upload/)できます。

![SuperSplat Interface](/img/user-manual/supersplat/editor/editor-hero.webp)

## 動画チュートリアル

### SuperSplat入門

SuperSplat Editorの基本を学ぶには、この動画による入門が最適です：

<div className="iframe-container">
    <iframe width="560" height="315" src="https://www.youtube.com/embed/MwzaEM2I55I" title="SuperSplat Basics" allowfullscreen></iframe>
</div>

### 詳細チュートリアル

SuperSplat Editorのより包括的なガイドについては、この詳細なチュートリアルをご覧ください：

<div className="iframe-container">
    <iframe width="560" height="315" src="https://www.youtube.com/embed/J37rTieKgJ8" title="SuperSplat In-Depth Tutorial" allowfullscreen></iframe>
</div>

## システム要件 {#system-requirements}

- **WebGPUに対応したブラウザー** — 最新のChromeまたはEdge、Safari 26以降、あるいはWebGPUを有効にしたFirefox。WebGPUが利用できない場合、Editorは読み込まれずに起動時にメッセージを表示します。
- **GPUアクセラレーション** — ブラウザーのハードウェアアクセラレーションを有効にしておいてください。非常に大きなスプラットには専用GPUが有効です。
- **インストール不要** — すべてブラウザーで動作します。必要に応じて、ブラウザーのアドレスバーからEditorをアプリとしてインストールすることもできます。インストールすると、ファイルマネージャーから`.ply`、`.splat`、`.sog`、`.spz`、`.ksplat`、`.ssproj`ファイルを直接開けます。

## 次のステップ

- SuperSplatが初めてなら、[はじめに](/user-manual/supersplat/getting-started/)でスプラットの読み込みから公開までを約10分で体験する
- [インターフェース概要](interface)で全体像を把握する
- 対応している[インポートとエクスポート](import-export)のフォーマットを学ぶ
- [選択とクリーンアップ](editing-splats)でキャプチャを整理し、[変形、測定、位置合わせ](transform-measure-align)で仕上げる
- [スプラットの管理](scene-management)で複数のキャプチャを扱い、[色と外観](color-and-appearance)で見た目を整える
- [キーボードショートカット](keyboard-shortcuts)を参照し、ワークフローが期待どおりに動作しない場合は[トラブルシューティング](troubleshooting)を確認する
- スプラットがクリーンになったら、superspl.atに[公開](/user-manual/supersplat/publishing/editor/)し、[Manageページ](/user-manual/supersplat/publishing/manage/)に表示し、[Studio](../studio/)で開きます
- ブラウザーの実験的な[WebMCP](webmcp)ツールを通じて、AIエージェントにシーンの確認と編集を任せる

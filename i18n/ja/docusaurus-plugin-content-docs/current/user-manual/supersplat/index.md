---
title: SuperSplat
description: "SuperSplatは、生の3D Gaussian Splatのキャプチャを、洗練された共有可能なシーンに仕上げます。ブラウザーベースのEditorでクリーンアップし、superspl.atに公開し、Studioでキュレーションし、どこにでも埋め込めます。"
---

import Link from '@docusaurus/Link';

[SuperSplat](https://superspl.at)は、生の3D Gaussian Splatのキャプチャを、洗練された共有可能な3Dシーンに仕上げるためのプラットフォームです。ブラウザーでクリーンアップし、ワンクリックで公開し、誰でもどんなデバイスからでも探索できるようにします。

<div className="iframe-container">
    <iframe src="https://superspl.at/s?id=3ae6a716" title="ミツバチ — superspl.atで公開・キュレーションされたGaussian Splat" allow="fullscreen; xr-spatial-tracking" allowFullScreen loading="lazy"></iframe>
</div>

ドラッグで回転、スクロールでズーム、番号付きのホットスポットをクリックしてみてください。この[danylyon](https://superspl.at/user/danylyon)によるミツバチは、[Editor](editor/)でクリーンアップし、[superspl.at](https://superspl.at)に公開し、[Studio](studio/)で注釈を付けたものです。このページでは、あなた自身のキャプチャで同じことを行う方法を案内します。

## 60秒でわかるSuperSplat

<div className="iframe-container">
    <iframe src="https://www.youtube.com/embed/ohEANEGjxJ0" title="60秒でわかるSuperSplat：3D Gaussian Splatの編集、公開、共有" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy"></iframe>
</div>

キャプチャ、クリーンアップ、公開、Studioでの仕上げ、共有。ワークフロー全体を1分で紹介します。

## どこから始めますか？

<div className="row path-cards">
  <div className="col col--6">
    <Link className="card path-card" to="/user-manual/supersplat/getting-started/">
      <div className="card__header"><h3>🧹 スプラットファイルを持っている</h3></div>
      <div className="card__body"><p>ブラウザーベースのEditorでフローターを取り除き、シーンをクロップして公開しましょう。クイックスタートに沿って進めれば、約10分で共有可能なシーンページが完成します。</p></div>
      <div className="card__footer">はじめに →</div>
    </Link>
  </div>
  <div className="col col--6">
    <Link className="card path-card" to="/user-manual/supersplat/studio/">
      <div className="card__header"><h3>🎬 スプラットを公開済み</h3></div>
      <div className="card__body"><p>Studioで仕上げましょう。最初のカメラを決め、フライスルーのキーフレームを作成し、注釈付きのホットスポットを追加し、ブルームやカラーグレーディングを調整し、スカイボックスを設定し、コリジョンでシーンを歩けるようにできます。</p></div>
      <div className="card__footer">Studio →</div>
    </Link>
  </div>
  <div className="col col--6">
    <Link className="card path-card" to="/user-manual/supersplat/developers/viewer/">
      <div className="card__header"><h3>🧩 自分のサイトやアプリでスプラットを使いたい</h3></div>
      <div className="card__body"><p>オープンソースのViewerをiframeで埋め込む、単一HTMLファイルのビューアーをエクスポートしてセルフホストする、あるいはAPIを使って自分のパイプラインから公開することができます。</p></div>
      <div className="card__footer">Viewer、埋め込み、API →</div>
    </Link>
  </div>
  <div className="col col--6">
    <Link className="card path-card" to="/user-manual/gaussian-splatting/creating/">
      <div className="card__header"><h3>📷 まだスプラットを持っていない</h3></div>
      <div className="card__body"><p>スプラットがどのようにキャプチャ・トレーニングされるかを学び、ワンタップのスマートフォンアプリからデスクトップのトレーナーまで、自分に合ったツールを選びましょう。最初のPLYができたら、ここに戻ってきてください。</p></div>
      <div className="card__footer">スプラットの作成 →</div>
    </Link>
  </div>
</div>

:::tip すでにクリーンなスプラットをお持ちですか？

Editorを省略できます。[superspl.atのホームページ](https://superspl.at)にあるオレンジ色の**Upload Splat**ボタンを押すか、[Direct Upload](/user-manual/supersplat/publishing/upload/)を使って、完成済みのファイルを[Manageページ](/user-manual/supersplat/publishing/manage/)に直接公開できます。

:::

## 各コンポーネントの関係

SuperSplatのコンポーネントには、クリエイターとして使うもの、訪問者が作品を視聴するために使うもの、そして汎用のユーティリティがあります。

```mermaid
flowchart TB
    subgraph you [あなた：作成して公開]
        direction LR
        raw([Splat file]) --> editor([Editor])
        raw --> upload([Direct Upload])
        editor --> manage([Manage])
        upload --> manage
        manage <--> studio([Studio])
    end

    manage --> scene(["Scene page（Viewerをホスト）"])

    subgraph visitors [訪問者：発見して閲覧]
        direction LR
        explore([Explore]) <--> scene
        profile([User Profile]) <--> scene
    end
```

| サーフェス | 概要 | 場所 |
|---------|------------|----------------|
| **[Editor](editor/)** | スプラットをクリーンアップ、クロップ、色調整、アニメーション化するブラウザーベースのエディター。superspl.atに公開できます。 | [superspl.at/editor](https://superspl.at/editor) |
| **[Direct Upload](/user-manual/supersplat/publishing/upload/)** | Editorを開かずに、すでにクリーンなスプラットファイルを公開します。 | [superspl.at](https://superspl.at)のオレンジ色の**Upload Splat**ボタン |
| **[Manage](/user-manual/supersplat/publishing/manage/)** | あなたのスプラットライブラリ：タイトルや説明の編集、公開範囲の変更、ダウンロード可否とライセンスの選択、削除、Studioで開く操作ができます。 | [superspl.at/manage](https://superspl.at/manage) |
| **[Studio](studio/)** | 公開後の視聴体験をキュレーションします：Look & Tone、スカイボックス、カメラ、カメラアニメーション、コリジョン、ポストエフェクト、注釈。 | `superspl.at/scene/<hash>/studio` |
| **[Scene page](/user-manual/supersplat/viewing/scene-page/)** | 公開済みスプラットの公開ページ：埋め込みビューアー、シェア、埋め込み、ダウンロード、コメント、いいね、おすすめスプラット。 | `superspl.at/scene/<hash>` |
| **[Explore](/user-manual/supersplat/viewing/explore/)** | ソート、期間、特集フィルターと検索を備えた公開ギャラリー。superspl.atのホームページです。 | [superspl.at](https://superspl.at) |
| **[User Profile](/user-manual/supersplat/viewing/user-profile/)** | クリエイターの公開ページ：アバター、自己紹介、ソーシャルリンク、公開済みスプラット。 | `superspl.at/user/<username>` |
| **[Viewer](/user-manual/supersplat/developers/viewer/)** | シーンページとEditorのHTMLエクスポートを動かしているオープンソースのウェブビューアー。自分のページに埋め込むか、セルフホストできます。 | npm `@playcanvas/supersplat-viewer`、[GitHub](https://github.com/playcanvas/supersplat-viewer) |
| **[Convert](convert)** | [splat-transform](/user-manual/splat-transform/) CLIのウェブフロントエンド：ブラウザー上で形式変換、トランスフォーム、フィルターを実行します。 | [superspl.at/convert](https://superspl.at/convert) |
| **[APIと統合](/user-manual/supersplat/developers/api-integrations/)** | キャプチャツール、トレーニングパイプライン、カスタムアプリケーションからシーンを公開・確認します。 | [APIリファレンス](/user-manual/api/supersplat/) |

## 知っておきたいこと

- **すべてブラウザーで動きます。** Editorはスプラットをローカルで読み込み、あなたが公開を選ぶまで何もアップロードされません。[WebGPUに対応したブラウザー](/user-manual/supersplat/editor/#system-requirements)が必要です。
- **閲覧は匿名でできます。** 公開、いいね、コメントには無料のPlayCanvasアカウントが必要です。[アカウント作成](/user-manual/account-management/user-accounts/account-creation)を参照してください。
- **中核はオープンソースです。** [Editor](https://github.com/playcanvas/supersplat)、[Viewer](https://github.com/playcanvas/supersplat-viewer)、そしてConvertを支える[splat-transform](https://github.com/playcanvas/splat-transform)はMITライセンスです。Studio、Manage、Explore、シーンページ、公開APIはPlayCanvasがsuperspl.atでホストしています。
- **公開時に自動で最適化されます。** 公開されたすべてのスプラットはSOG形式に圧縮され、100万ガウシアンを超えるスプラットはプログレッシブにストリーミングされるため、どのデバイスでも高速に読み込めます。[ストリーミングとパフォーマンス](/user-manual/supersplat/publishing/streaming/)を参照してください。
- **セルフホストもできます。** Editorから単一HTMLファイルのビューアーをエクスポートするか、Viewerのnpmパッケージを使います。[ビューアーのセルフホスティング](/user-manual/supersplat/developers/self-hosting/)を参照してください。

## 最新情報を追う

- [PlayCanvasブログのSuperSplat関連記事](https://blog.playcanvas.com/tags/supersplat/)
- [Discord](https://discord.gg/qcydPEtn65) — 質問や作品の共有に
- [GitHub](https://github.com/playcanvas/supersplat) — Issueやコントリビューションに

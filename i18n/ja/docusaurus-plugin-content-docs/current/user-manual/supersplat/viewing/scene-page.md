---
title: シーンページ
description: "superspl.atに公開されたスプラットの公開ページ — 埋め込みビューアー、シェア、埋め込み、ダウンロード、コメント、いいね、おすすめスプラット。"
---

`https://superspl.at/scene/<hash>`にある**シーンページ**は、公開済みスプラットの公開フェイスです。[Editor](/user-manual/supersplat/editor/)で作成し、[Studio](/user-manual/supersplat/studio/)でキュレーションした内容のすべてが、訪問者にはここに表示されます。オーナーには、Studioを開いたりManageに戻ったりする追加のコントロールが見えます。

訪問者はPlayCanvasアカウントなしでシーンページを閲覧できます。スプラットへの**いいね**、コメント投稿、クリエイターの**フォロー**、スプラットの**ダウンロード**にはアカウントが必要です。

## 訪問者に表示されるもの

シーンのコンテンツは、中央の**埋め込みビューアー**と、メタデータやアクションのある右側の**サイドバー**に分かれています。

![バンブルビースプラットのシーンページ — 中央の埋め込みビューアーと、メタデータやアクションのサイドバー](/img/user-manual/supersplat/viewing/scene-page.webp)

### 埋め込みビューアー

ビューアーはオープンソースの[SuperSplat Viewer](/user-manual/supersplat/developers/viewer/)で、iframe内でレンダリングされます。[Studio](/user-manual/supersplat/studio/)で設定した、またはエディターから公開したカメラ、[カメラアニメーション](/user-manual/supersplat/studio/animation)、注釈、ポストエフェクト、スカイボックス、コリジョンが、すべてここに反映されます。訪問者は、シーンをオービットやフライで見て回ったり、（コリジョンが設定されていれば）シーン内をウォークスルーしたりできるほか、注釈を順にたどる、カメラアニメーションを再生する、対応デバイスでVRやARに入る、といった操作も行えます。ビューアー下部に沿って並ぶツールバーには、カメラモードと、ビューアーの設定・コントロール・情報の各パネルがあります。[ビューアーの操作](/user-manual/supersplat/viewing/controls)と[VRとARでの表示](/user-manual/supersplat/viewing/xr)を参照してください。

### サイドバーのメタデータ

| フィールド | 表示内容 |
|-------|---------------|
| **Title** | [Edit Splatダイアログ](/user-manual/supersplat/publishing/manage)で設定した見出し。 |
| **Author** | クリエイターの[ユーザープロファイル](/user-manual/supersplat/viewing/user-profile)へのリンク付きチップ。**Follow**ボタンで[クリエイターをフォロー](/user-manual/supersplat/viewing/user-profile#following)できます。 |
| **Views** | 総閲覧数。 |
| **Downloads** | 総ダウンロード数。スプラットがダウンロード可能な場合にのみ表示されます。 |
| **Visibility badge** | **Public**または**Unlisted**。 |
| **Software used** | Edit Splatダイアログでタグ付けしたツール（キャプチャ／トレーニングツール）のチップ。クリックすると、[そのツールで作られたほかのスプラット](/user-manual/supersplat/viewing/explore#splats-by-software)が表示されます。 |
| **Description** | Edit Splatダイアログで設定した詳しい説明（サニタイズされたHTML）。 |
| **Format / size** | 公開済みスプラットのフォーマットとダウンロードサイズ。ツールチップ付き。 |
| **Splat count** | 公開済みスプラットのガウシアン数。ツールチップには、[ストリーミング](/user-manual/supersplat/publishing/streaming)されるスプラットの詳細レベルと、球面調和関数のバンド数が表示されます。 |
| **Created** | スプラットが公開された相対時刻。ホバーで正確な日付が表示されます。 |

### アクションボタン {#actions}

| ボタン | 動作 |
|--------|--------------|
| **Like**（サムズアップ） | スプラットのいいね数を表示し、あなたのいいねを切り替えます。あなたがいいねしていればハイライトされます。ログインが必要です — 匿名の訪問者にはサインインが促されます。 |
| **Share** | [Shareダイアログ](#share-dialog)を開きます。 |
| **Embed** | [Embedダイアログ](#embed-dialog)を開きます。 |
| **Download** | [Downloadダイアログ](#download-dialog)を開きます。スプラットがダウンロード可能な場合にのみ表示されます。 |

オーナーにはこのシーンの[Studio](/user-manual/supersplat/studio/)を開く**Edit in Studio**のエントリポイントも表示されます。

## Shareダイアログ {#share-dialog}

Shareダイアログはソーシャルプラットフォームへのワンクリック共有と、コピー可能なリンクを提供します。

| アクション | 挙動 |
|--------|----------|
| **Facebook / X / LinkedIn / Reddit** | プラットフォームの共有インテントを、シーンのURLとタイトルが事前入力された状態で開きます。 |
| **Copy link** | シーンURLをクリップボードにコピーし、短い **Copied!** 確認を表示します。 |

## Embedダイアログ {#embed-dialog}

Embedダイアログは、自分のウェブページに貼り付けられる`<iframe>`スニペットを提供します。スニペットはシーンの公開URLを参照するため、Studioでの変更は自動的に反映されます。

![ライブプレビューとレスポンシブサイズ設定を表示したEmbedダイアログ](/img/user-manual/supersplat/viewing/embed-dialog.webp)

| オプション | 動作 |
|------------|------|
| **Controls** | 埋め込みビューアーの操作ボタンの表示を切り替えます。 |
| **Autoplay** | 埋め込みビューアーの読み込み時にシーンのアニメーションを自動再生します。 |
| **Responsive** | アスペクト比16:9で表示領域の幅いっぱいに広げます。 |
| **Fixed size** | 幅と高さをピクセル単位で指定します。 |

設定を変更すると、ライブプレビューとiframeのコードが更新されます。**Copy embed code**を選択し、コピーしたコードをウェブページに貼り付けます。

superspl.atを参照するのではなく、ビューアーの自前コピーをホストしてスプラットを自己完結型のファイルにバンドルしたい場合は、[ビューアーのセルフホスティング](/user-manual/supersplat/developers/self-hosting)を参照してください。

## Downloadダイアログ {#download-dialog}

Downloadボタンは、[Manageページ](/user-manual/supersplat/publishing/manage)でオーナーがスプラットに対して**Downloadable**を有効にしている場合にのみ表示されます。クリックするとDownloadダイアログが開き、以下を提供します：

| セクション | 内容 |
|---------|----------|
| **Targets** | ダウンロードできるフォーマットの一覧 — 通常は元の公開フォーマット、圧縮済みPLY、自己完結型のHTMLビューアー、（シーンにコリジョンがある場合は）`voxel.zip`。各エントリにはファイルサイズが表示されます。 |
| **License** | オーナーが選んだクリエイティブ・コモンズライセンスを表示する展開可能なセクション。CCアイコン、概要、**Open License**リンク、貼り付け可能なクレジット文を生成する**Copy Credit**ボタンを表示します。 |

:::note 準備に時間がかかる場合があります

一部のダウンロード対象はオンデマンドで生成されます — ファイル生成中はダイアログに **Preparing…** の状態が表示され、その後ダウンロード可能になります。

:::

## コメント {#comments}

ビューアーの下にはコメントセクションがあります。サインインしていれば誰でもコメントを投稿でき、スプラットのオーナーは任意のコメントを削除できます。

- 各コメントには、投稿者のアバター、ユーザー名、タイムスタンプ、サニタイズされたHTML本文が表示されます。
- 個々のコメントにいいねできます（コメントごとのサムズアップアイコン）。
- コメントリストはページネーションされ、1ページあたり最大**100コメント**が返されます。
- コメントは新しい順に並びます。

投稿にはPlayCanvasアカウントが必要です — 未認証の訪問者にはサインインを促すプロンプトが表示されます。

## いいね {#likes}

アクションバーの**Like**ボタン（サムズアップ）はワンクリックのトグルで、いいね数も表示します。カウントはすぐに更新されます。いいねにはPlayCanvasアカウントが必要で、アカウントのない訪問者にはサインインが促されます。

## おすすめスプラット

ページ下部近くのカルーセルが、関連するスプラットをいくつかおすすめします。任意のカードをクリックすると、そのシーンページへ移動します。

## 関連項目

- [Studio](/user-manual/supersplat/studio/) — オーナーはStudioを使って、ここで訪問者が見るものを変更します
- [Viewerの埋め込み](/user-manual/supersplat/developers/embedding) — スプラットの表示方法をプログラム的に完全制御する場合
- [Manage](/user-manual/supersplat/publishing/manage) — メタデータの編集、公開範囲の変更、ダウンロード可否とライセンスの選択

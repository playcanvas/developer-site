---
title: アプリ - Download app
description: POST apps/downloadでstaticまたはnpm形式のアプリのダウンロードジョブを開始し、完了までjobsをポーリングしてパッケージ化されたアプリのダウンロードURLを取得します。
---

## ルートURL

```none
POST https://playcanvas.com/api/apps/download
```

## 説明

自分のサーバーでセルフホストすることができるアプリをダウンロードできます。リクエストによりダウンロードジョブが開始され、ジョブの詳細がレスポンスで返されます。[idを指定してジョブをポール](/user-manual/api/job-get)して、そのステータスが「完了」または「エラー」になるまで待ちます。ジョブが完了すると、その`data.download_url`プロパティにアプリパッケージをダウンロードするためのURLが入ります。

`format`でパッケージタイプを選択します。省略するか`static`に設定すると標準のセルフホスト用パッケージ、`npm`に設定するとViteベースのnpmプロジェクトとしてダウンロードされます。利用可能なダウンロード形式と[NPMプロジェクト構造](/user-manual/editor/publishing/downloading/#npm-project-structure)の詳細については、[ビルドのダウンロード](/user-manual/editor/publishing/downloading/#download-formats)を参照してください。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" -H "Content-Type: application/json" -X POST -d '{"project_id": {projectId}, "scenes": [{sceneId}], "name": "My App", "format": "npm"}' "https://playcanvas.com/api/apps/download"
```

## パラメーター

| 名前                      | タイプ        | 必須  | デフォルト      | 説明                                                                                                                                                                    |
| ----------------------- | ---------- | :-: | :--------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `project_id`            | `number`   | ✔️  | —          | プロジェクトID。 |
| `name`                  | `string`   | ✔️  | —          | アプリの名前。1000文字未満にする必要があります。 |
| `scenes`                | `number[]` | ✔️  | —          | アプリに含めるシーンIDのリスト。リストの最初のシーンがアプリケーションの初期シーンとして使用されます。 |
| `branch_id`             | `string`   |     | メインブランチ    | ブランチID。 |
| `description`           | `string`   |     | —          | アプリの説明。10,000文字未満にする必要があります。 |
| `version`               | `string`   |     | —          | アプリのバージョン。最大20文字の文字列を指定できます。 |
| `release_notes`         | `string`   |     | —          | アプリのリリースノート。最大10,000文字の文字列を指定できます。 |
| `scripts_concatenate`   | `boolean`  |     | `false`    | スクリプトを連結する場合は true に設定します。 |
| `scripts_minify`        | `boolean`  |     | `false`    | スクリプトを最小化する場合は true に設定します。`scripts_concatenate` が true の場合にのみ適用されます。                                                                                                 |
| `scripts_sourcemaps`    | `boolean`  |     | `false`    | スクリプトのソースマップを生成する場合は true に設定します。 |
| `optimize_scene_format` | `boolean`  |     | `false`    | シーンを最適化されたフォーマットにする場合は true に設定します（詳しくは[シーンフォーマットの最適化](/user-manual/optimization/optimizing-scene-format)を参照してください）。 |
| `format`                | `string`   |     | `static`   | ダウンロードするパッケージタイプ: `static`または`npm`。[ビルドのダウンロード](/user-manual/editor/publishing/downloading/#download-formats)を参照してください。                                               |
| `engine_version`        | `string`   |     | サポートされる最新版 | 特定のバージョンが必要な場合は、Engine のバージョン文字列（[リリースの一覧](https://github.com/playcanvas/engine/releases)）を設定します。省略すると、プロジェクトのメジャーバージョンで Editor がサポートする最新の Engine バージョンが使用されます。       |

## レスポンススキーマ

```none
ステータス:201 Created
```

```json
{
    "status": "running" | "complete" | "error",
    "messages": list of strings,
    "created_at": date,
    "modified_at": date,
    "data": {
        "concatenate": boolean,
        "branch_id": string,
        "optimize_scene_format": boolean,
        "format": "static" | "npm",
        "minify": boolean,
        "name": string,
        "sourcemaps": boolean,
        "scenes": list of int scene ids,
        "engineVersion": string,
        "preload_bundle": boolean,
        "project_id": int,
        "owner_id": int
    },
    "id": int
}
```

## エラー

| コード | 説明       |
| ---- | ----------------- |
| 401  | Unauthorized |
| 403  | Forbidden |
| 404  | Project not found |
| 404  | Owner not found |
| 404  | Scene not found |
| 429  | Too many requests |

## レート制限

このルートは[厳格](/user-manual/api#rate-limiting)なレート制限を使用します。

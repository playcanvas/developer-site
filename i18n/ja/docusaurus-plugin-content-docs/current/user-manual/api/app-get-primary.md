---
title: アプリ - Get primary app
description: プロジェクトIDでプライマリの公開アプリのメタデータをGETし、PlayCanvas REST APIでベアラー認証を使います。
---

## ルートURL

```none
GET https://playcanvas.com/api/projects/:projectId/app
```

## 説明

プロジェクトのプライマリーアプリを取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" https://playcanvas.com/api/projects/{projectId}/app
```

## パラメーター

| 名前          | タイプ      | 必須  | デフォルト | 説明                     |
| ----------- | -------- | :-: | :---: | ---------------------- |
| `projectId` | `number` | ✔️  | —     | プロジェクトID。 |

## レスポンススキーマ

```none
ステータス:200
```

```json
{
    "id": int,
    "project_id": int,
    "owner_id": int,
    "name": string,
    "description": string,
    "version": string,
    "release_notes": string,
    "thumbnails": {
        "s": string,
        "m": string,
        "l": string,
        "xl": string
    },
    "size": int,
    "views": int,
    "completed_at": date,
    "created_at": date,
    "modified_at": date,
    "url": string
}
```

## エラー

| コード | 説明                         |
| ---- | ----------------------------------- |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | プロジェクトが見つかりません |
| 404  | プロジェクトにプライマリアプリがありません |
| 404  | アプリが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

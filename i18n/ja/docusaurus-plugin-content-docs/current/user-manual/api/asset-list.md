---
title: アセット - List assets
description: GETのskipとlimitでプロジェクトブランチ内のすべてのAssetをページ分割一覧し、レスポンスの形と例を含みます。
---

## ルートURL

```none
GET https://playcanvas.com/api/projects/:projectId/assets?branchId=:branchId&skip=:skip&limit=:limit
```

## 説明

特定のブランチのプロジェクト内のすべてのアセットの詳細を取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" "https://playcanvas.com/api/projects/{projectId}/assets?branchId={branchId}&skip={number}&limit={number}"
```

HTTP リクエスト

```text
GET https://playcanvas.com/api/projects/{projectId}/assets?branchId={branchId}&skip={number}&limit={number}
Authorization: Bearer {accessToken}
```

## パラメーター

| 名前          | タイプ      | 必須  | デフォルト | 説明                                                            |
| ----------- | -------- | :-: | :---: | ------------------------------------------------------------- |
| `projectId` | `number` | ✔️  | —     | プロジェクトID。 |
| `branchId`  | `string` | ✔️  | —     | ブランチID。 |
| `skip`      | `number` |     | `0`   | 一覧の前にスキップするアセットの数。ページネーションに使用します。 |
| `limit`     | `number` |     | `16`  | 一覧に含めるアセットの最大数。上限は100000です。 |

## レスポンススキーマ

```none
ステータス:200
```

```json
{
    "result": [{
        "id": int,
        "modifiedAt": date,
        "createdAt": date,
        "state": "ready" | "processing" | "error",
        "name": string,
        "type": string,
        "scope":{
            "type": string,
            "id": int
        },
        "source": bool,
        "sourceId": bool,
        "tags": list of strings,
        "preload": bool,
        "file": {
            "hash": string,
            "filename": string,
            "size": int,
            "url": string
        },
        "parent": int
    }, ...],
    "pagination": {
        "skip": int,
        "limit": int,
        "total": int,
    }
}
```

## エラー

| コード | 説明       |
| ---- | ----------------- |
| 401  | Unauthorized |
| 403  | Forbidden |
| 404  | Project not found |
| 429  | Too many requests |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

---
title: シーン - List scenes
description: "認証とレスポンススキーマ付きで GET projects/:projectId/scenes を使い、指定した branch id のプロジェクト内の全 Scene を一覧します。"
---

## ルートURL

```none
GET https://playcanvas.com/api/projects/:projectId/scenes?branchId=:branchId
```

## 説明

プロジェクト内の全てのシーンのリストを取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" "https://playcanvas.com/api/projects/{projectId}/scenes?branchId={branchId}"
```

HTTP リクエスト

```text
GET https://playcanvas.com/api/projects/{projectId}/scenes?branchId={branchId}
Authorization: Bearer {accessToken}
```

## パラメーター

| 名前          | タイプ      | 必須  | デフォルト   | 説明                     |
| ----------- | -------- | :-: | :-----: | ---------------------- |
| `projectId` | `number` | ✔️  | —       | プロジェクトID。 |
| `branchId`  | `string` |     | メインブランチ | ブランチID。 |

## レスポンススキーマ

```none
ステータス:200
```

```json
{
    "result": [{
      "id": int,
      "projectId": int,
      "name": string,
      "created": date,
      "modified": date
    }, ...]
}
```

## エラー

| コード | 説明       |
| ---- | ----------------- |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | プロジェクトが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

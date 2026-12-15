---
title: ブランチ - Create branch
description: POST /api/branchesでソースブランチとオプションのチェックポイントから新しいプロジェクトブランチを作成し、JSONボディと例を含みます。
---

## ルートURL

```none
POST https://playcanvas.com/api/branches
```

## 説明

既存のブランチから、オプションで特定のチェックポイントを指定して、新しいブランチを作成します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" -H "Content-Type: application/json" -X POST -d '{"projectId": {projectId}, "name": "My New Branch", "sourceBranchId": "{sourceBranchId}"}' "https://playcanvas.com/api/branches"
```

HTTP リクエスト

```text
POST https://playcanvas.com/api/branches
Authorization: Bearer {accessToken}
Content-Type: application/json

{
    "projectId": {projectId},
    "name": "My New Branch",
    "sourceBranchId": "{sourceBranchId}"
}
```

## パラメーター

| 名前                   | タイプ      | 必須  | デフォルト       | 説明                                                                                        |
| -------------------- | -------- | :-: | :---------: | ----------------------------------------------------------------------------------------- |
| `name`               | `string` | ✔️  | —           | 新しいブランチの名前。空にはできず、1000文字を超えることはできません。 |
| `projectId`          | `number` | ✔️  | —           | プロジェクトID。 |
| `sourceBranchId`     | `string` | ✔️  | —           | 新しいブランチの作成元となるブランチのID。 |
| `sourceCheckpointId` | `string` |     | 最新のチェックポイント | 新しいブランチの作成元となるチェックポイントのID。作成元のブランチに属している必要があります。 |

## レスポンススキーマ

```none
ステータス: 201 Created
```

```json
{
    "id": string,
    "projectId": int,
    "name": string,
    "createdAt": date,
    "closed": bool,
    "permanent": bool,
    "latestCheckpointId": string,
    "user": {
        "id": int,
        "fullName": string,
        "username": string
    }
}
```

## エラー

| コード | 説明                                        |
| ---- | -------------------------------------------------- |
| 400  | 無効なリクエスト / ブランチ名が既に存在します |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | プロジェクトが見つかりません / ブランチが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

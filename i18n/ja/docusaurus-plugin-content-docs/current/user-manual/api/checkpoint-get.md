---
title: チェックポイント - Get checkpoint
description: REST APIからIDで単一のチェックポイントレコードを取得し、バージョン履歴の確認や自動化ワークフローに使います。
---

## ルートURL

```none
GET https://playcanvas.com/api/checkpoints/:id
```

## 説明

IDを指定してチェックポイントを取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" "https://playcanvas.com/api/checkpoints/{id}"
```

HTTP リクエスト

```text
GET https://playcanvas.com/api/checkpoints/{id}
Authorization: Bearer {accessToken}
```

## パラメーター

| 名前   | タイプ      | 必須  | デフォルト | 説明                        |
| ---- | -------- | :-: | :---: | ------------------------- |
| `id` | `string` | ✔️  | —     | チェックポイントID。 |

## レスポンススキーマ

```none
ステータス: 200
```

```json
{
    "id": string,
    "user": {
        "id": int,
        "fullName": string,
        "username": string
    },
    "createdAt": date,
    "description": string
}
```

## エラー

| コード | 説明          |
| ---- | -------------------- |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | チェックポイントが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

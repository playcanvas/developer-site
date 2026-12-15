---
title: ジョブ - Get job
description: IDで非同期のエクスポートとダウンロードのjobsをポーリングし、ステータスが完了またはエラーになるまで待ち、ジョブのペイロードデータから結果URLを読み取ります。
---

## ルートURL

```none
GET https://playcanvas.com/api/jobs/:id
```

## 説明

指定されたIDのジョブを取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" "https://playcanvas.com/api/jobs/{id}"
```

## パラメーター

| 名前   | タイプ      | 必須  | デフォルト | 説明                 |
| ---- | -------- | :-: | :---: | ------------------ |
| `id` | `number` | ✔️  | —     | ジョブID。 |

## レスポンススキーマ

```none
ステータス:200
```

```json
{
    "id": int,
    "created_at": date,
    "modified_at": date,
    "status": "running" | "complete" | "error",
    "messages": list of strings,
    "data": object
}
```

## エラー

| コード | 説明       |
| ---- | ----------------- |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | ジョブが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

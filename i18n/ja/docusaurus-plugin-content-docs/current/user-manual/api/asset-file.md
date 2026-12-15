---
title: アセット - Get asset file
description: ブランチのファイル名で特定のAssetファイルバリアントを取得し、URLパターン、認証、レスポンス処理を含みます。
---

## ルートURL

```none
GET https://playcanvas.com/api/assets/:assetId/file/:filename?branchId=:branchId
```

## 説明

単一アセットの詳細を取得します。

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" "https://playcanvas.com/api/assets/{assetId}/file/{filename}?branchId={branchId}"
```

HTTP リクエスト

```text
GET https://playcanvas.com/api/assets/{assetId}/file/{filename}?branchId={branchId}
Authorization: Bearer {accessToken}
```

## パラメーター

| 名前         | タイプ      | 必須  | デフォルト | 説明                         |
| ---------- | -------- | :-: | :---: | -------------------------- |
| `assetId`  | `number` | ✔️  | —     | アセットID。 |
| `branchId` | `string` | ✔️  | —     | ブランチID。 |
| `filename` | `string` | ✔️  | —     | アセットのファイル名。 |

## レスポンススキーマ

```none
ステータス:200
```

```none
{fileContents}
```

## エラー

| コード | 説明                |
| ---- | -------------------------- |
| 401  | 認証されていません |
| 403  | アクセスが禁止されています |
| 404  | プロジェクトまたはアセットが見つかりません |
| 429  | リクエストが多すぎます |

## レート制限

このルートは[通常](/user-manual/api#rate-limiting)のレート制限を使用します。

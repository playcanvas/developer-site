---
title: アセット - Delete asset
description: REST APIでブランチ上のAssetを永続的に削除し、チェックポイントに関する警告と必須のブランチクエリパラメータを説明します。
---

## ルートURL

```none
GET https://playcanvas.com/api/assets/:assetId?branchId=:branchId
```

## 説明

プロジェクトのブランチからアセットを完全に削除します。

:::warning

アセットを削除することは永続的で、取り消すことができるのはチェックポイントを取っている場合のみです。

:::

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" -X DELETE "https://playcanvas.com/api/assets/{assetId}?branchId={branchId}"
```

HTTP リクエスト

```text
DELETE https://playcanvas.com/api/assets/{assetId}?branchId={branchId}
Authorization: Bearer {accessToken}
```

## パラメーター

| 名前         | タイプ      | 必須  | デフォルト | 説明                                             |
| ---------- | -------- | :-: | :---: | ---------------------------------------------- |
| `assetId`  | `number` | ✔️  | —     | 削除するアセットのID。 |
| `branchId` | `string` | ✔️  | —     | アセットを削除するブランチのID。 |

## レスポンススキーマ

```none
ステータス:200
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

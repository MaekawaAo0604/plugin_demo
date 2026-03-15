# Demo App

ユーザー認証機能を持つシンプルなアプリケーションです。

## セットアップ

```bash
npm install demo-app
```

## 主な機能

- ユーザー認証（ログイン/ログアウト）
- ユーザープロフィール管理

## 使い方

```typescript
import { authenticate } from './src/auth';

// ユーザー認証
const user = await authenticate('admin', 'password123');
console.log(user.name); // "Admin User"
```

## ユーティリティ

- `formatDate(date)`: 日付を YYYY-MM-DD 形式で返す

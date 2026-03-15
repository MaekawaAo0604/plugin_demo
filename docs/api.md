# API リファレンス

## 認証 API

### `authenticate(username, password)`

ユーザー名とパスワードでログインします。

**引数**:
- `username` (string): ユーザー名
- `password` (string): パスワード

**戻り値**: `Promise<User>`

**例**:
```typescript
const user = await authenticate('admin', 'password123');
```

### `logout(userId)`

ユーザーをログアウトさせます。

**引数**:
- `userId` (string): ユーザーID

**戻り値**: `Promise<void>`

## ユーザー API

### `getProfile(userId)`

ユーザーのプロフィール情報を取得します。

**引数**:
- `userId` (string): ユーザーID

**戻り値**: `Promise<UserProfile>`

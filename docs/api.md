# API リファレンス

## 認証 API

### `authenticate(credentials)`

認証情報オブジェクトでログインします。

**引数**:
- `credentials` (AuthCredentials): 認証情報オブジェクト
  - `username` (string): ユーザー名
  - `password` (string): パスワード
  - `options?` (AuthOptions): オプション
    - `rememberMe?` (boolean): セッション永続化
    - `mfaToken?` (string): MFAトークン

**戻り値**: `Promise<User>`

**例**:
```typescript
const user = await authenticate({ username: 'admin', password: 'password123' });
```

### `logout(userId, options?)`

ユーザーをログアウトさせます。

**引数**:
- `userId` (string): ユーザーID
- `options?` (object): ログアウトオプション
  - `allDevices?` (boolean): 全デバイスからログアウト

**戻り値**: `Promise<void>`

## ユーザー API

### `getProfile(userId)`

ユーザーのプロフィール情報を取得します。

**引数**:
- `userId` (string): ユーザーID

**戻り値**: `Promise<UserProfile>`

## パスワード API

### `resetPassword(email)`

パスワードリセットメールを送信します。

**引数**:
- `email` (string): メールアドレス

**戻り値**: `Promise<{ success: boolean; message: string }>`

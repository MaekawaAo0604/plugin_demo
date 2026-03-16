interface AuthCredentials {
  username: string;
  password: string;
  options?: AuthOptions;
}

interface AuthOptions {
  rememberMe?: boolean;
  mfaToken?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

/**
 * ユーザー認証を行う
 * @param credentials - 認証情報オブジェクト
 * @returns 認証されたユーザー情報
 */
export async function authenticate(credentials: AuthCredentials): Promise<User> {
  const { username, password, options } = credentials;

  if (options?.mfaToken) {
    await verifyMFA(username, options.mfaToken);
  }

  const user = await verifyCredentials(username, password);

  if (options?.rememberMe) {
    await createPersistentSession(user.id);
  }

  return user;
}

/**
 * ユーザーをログアウトさせる
 * @param userId - ユーザーID
 * @param options - ログアウトオプション
 */
export async function logout(userId: string, options?: { allDevices?: boolean }): Promise<void> {
  if (options?.allDevices) {
    await revokeAllSessions(userId);
  } else {
    await revokeCurrentSession(userId);
  }
}

/**
 * ユーザープロフィールを取得する
 */
export async function getProfile(userId: string): Promise<UserProfile> {
  return await fetchProfile(userId);
}

/**
 * パスワードをリセットする（新機能）
 */
export async function resetPassword(email: string): Promise<{ success: boolean; message: string }> {
  const token = generateResetToken(email);
  await sendResetEmail(email, token);
  return { success: true, message: 'リセットメールを送信しました' };
}

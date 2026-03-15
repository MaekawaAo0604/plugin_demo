interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

/**
 * ユーザー認証を行う
 * @param username - ユーザー名
 * @param password - パスワード
 * @returns 認証されたユーザー情報
 */
export async function authenticate(username: string, password: string): Promise<User> {
  const user = await verifyCredentials(username, password);
  return user;
}

/**
 * ユーザーをログアウトさせる
 * @param userId - ユーザーID
 */
export async function logout(userId: string): Promise<void> {
  await revokeCurrentSession(userId);
}

/**
 * ユーザープロフィールを取得する
 */
export async function getProfile(userId: string): Promise<UserProfile> {
  return await fetchProfile(userId);
}

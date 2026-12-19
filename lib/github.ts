// 브라우저에서 GitHub 저장소의 파일을 직접 읽고 쓰는 최소한의 도우미.
// 서버가 없으므로 개인 액세스 토큰을 사용자의 브라우저에만 보관한다.

const API = "https://api.github.com";

export type Auth = { repo: string; token: string; branch: string };

export class GitHubError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request(auth: Pick<Auth, "token">, path: string, init?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${auth.token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new GitHubError(res.status, body?.message ?? res.statusText);
  }
  return res.json();
}

/** 저장소에 쓸 권한이 있는지 확인하고 기본 브랜치 이름을 돌려준다. */
export async function connect(repo: string, token: string): Promise<Auth> {
  const info = await request({ token }, `/repos/${repo}`);
  if (info.permissions && !info.permissions.push) {
    throw new GitHubError(403, "이 토큰에는 저장소에 쓸 권한이 없습니다.");
  }
  return { repo, token, branch: info.default_branch };
}

function decodeBase64(b64: string) {
  const binary = atob(b64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

function encodeBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export async function readJson<T>(auth: Auth, path: string): Promise<{ data: T; sha: string }> {
  const file = await request(auth, `/repos/${auth.repo}/contents/${path}?ref=${auth.branch}`);
  return { data: JSON.parse(decodeBase64(file.content)) as T, sha: file.sha };
}

/** 파일을 덮어쓰고 새 sha를 돌려준다. 그 사이 다른 곳에서 바뀌었으면 409로 실패한다. */
export async function writeJson(
  auth: Auth,
  path: string,
  data: unknown,
  sha: string,
  message: string,
): Promise<string> {
  const res = await request(auth, `/repos/${auth.repo}/contents/${path}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: encodeBase64(JSON.stringify(data, null, 2) + "\n"),
      sha,
      branch: auth.branch,
    }),
  });
  return res.content.sha;
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "@/lib/services/auth";

export function AuthForm({
  mode,
}: {
  mode: "login" | "signup" | "forgot";
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordValid = mode === "forgot" ? true : password.length >= 8;
  const canSubmit = emailValid && passwordValid && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === "forgot") {
        await new Promise((r) => setTimeout(r, 800));
        router.push("/login");
        return;
      }
      const fn = mode === "login" ? signIn : signUp;
      const user = await fn(email, password);
      router.push(user.onboardingCompleted ? "/home" : "/onboarding");
    } catch {
      setError("エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    login: "ログイン",
    signup: "アカウント作成",
    forgot: "パスワードを忘れた",
  };

  return (
    <>
      <h1 className="text-xl font-semibold text-ink">{titles[mode]}</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email">メールアドレス</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1"
            autoComplete="email"
          />
          {email && !emailValid ? (
            <p className="mt-1 text-xs text-vermilion">有効なメールアドレスを入力してください</p>
          ) : null}
        </div>
        {mode !== "forgot" ? (
          <div>
            <Label htmlFor="password">パスワード</Label>
            <div className="relative mt-1">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {password && !passwordValid ? (
              <p className="mt-1 text-xs text-vermilion">8文字以上で入力してください</p>
            ) : null}
          </div>
        ) : null}
        {error ? <p className="text-sm text-vermilion">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={!canSubmit}>
          {loading
            ? "処理中…"
            : mode === "forgot"
              ? "リセットリンクを送信"
              : mode === "login"
                ? "ログイン"
                : "登録"}
        </Button>
      </form>
      {mode !== "forgot" ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            type="button"
            onClick={() => void signIn("oauth@google.com", "oauth")}
          >
            Google
          </Button>
          <Button
            variant="secondary"
            type="button"
            onClick={() => void signIn("oauth@apple.com", "oauth")}
          >
            Apple
          </Button>
        </div>
      ) : null}
      <p className="mt-6 text-center text-sm text-ink-2">
        {mode === "login" ? (
          <>
            <Link href="/forgot" className="text-indigo">
              パスワードを忘れた
            </Link>
            {" · "}
            <Link href="/signup" className="text-indigo">
              新規登録
            </Link>
          </>
        ) : mode === "signup" ? (
          <Link href="/login" className="text-indigo">
            ログインはこちら
          </Link>
        ) : (
          <Link href="/login" className="text-indigo">
            ログインに戻る
          </Link>
        )}
      </p>
    </>
  );
}

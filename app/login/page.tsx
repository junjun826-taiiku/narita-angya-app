'use client'

import { FormEvent, Suspense, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '../../lib/supabase/client'

// useSearchParams を使う部分は Suspense の内側に置かないと、
// 本番ビルドの事前レンダリングで失敗する（missing-suspense-with-csr-bailout）。
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])

  const nextPath = searchParams.get('next') || '/next-preview'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(`ログインエラー: ${error.message}`)
      setLoading(false)
      return
    }

    router.replace(nextPath)
    router.refresh()
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#0f172a',
        color: '#e5e7eb',
        display: 'grid',
        placeItems: 'center',
        padding: '24px 16px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Yu Gothic", sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        }}
      >
        <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#94a3b8' }}>
          成田山詣行脚 進行管理アプリ
        </p>
        <h1 style={{ margin: '0 0 12px', fontSize: '32px', fontWeight: 800 }}>
          ログイン
        </h1>
        <p style={{ margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.7 }}>
          行脚担当・ポイントマン・閲覧担当のアカウントでログインしてください。
        </p>

        <form onSubmit={handleLogin} style={{ display: 'grid', gap: '16px' }}>
          <Field label="メールアドレス">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
              placeholder="example@citk.jp"
            />
          </Field>

          <Field label="パスワード">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
              placeholder="パスワード"
            />
          </Field>

          <button
            type="submit"
            disabled={loading}
            style={{
              border: 'none',
              background: loading ? '#475569' : '#2563eb',
              color: '#ffffff',
              padding: '14px 16px',
              borderRadius: '12px',
              fontWeight: 800,
              fontSize: '16px',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>

        {message ? (
          <p style={{ marginTop: '16px', color: '#fca5a5', lineHeight: 1.7 }}>
            {message}
          </p>
        ) : null}
      </div>
    </main>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label style={{ display: 'grid', gap: '8px' }}>
      <span style={{ fontWeight: 700, color: '#e2e8f0' }}>{label}</span>
      {children}
    </label>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#0f172a',
  color: '#f8fafc',
  border: '1px solid #334155',
  borderRadius: '12px',
  padding: '12px 14px',
  fontSize: '16px',
  outline: 'none',
}

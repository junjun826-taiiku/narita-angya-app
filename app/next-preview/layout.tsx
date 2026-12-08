import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'

type Profile = {
  display_name: string | null
  role: 'admin' | 'gyokyaku' | 'pointman' | 'viewer'
}

const roleLabelMap: Record<Profile['role'], string> = {
  admin: '管理者',
  gyokyaku: '行脚担当',
  pointman: 'ポイントマン',
  viewer: '閲覧のみ',
}

export default async function NextPreviewLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?next=/next-preview')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, role')
    .eq('id', user.id)
    .maybeSingle<Profile>()

  const role = profile?.role ?? 'viewer'
  const displayName = profile?.display_name || user.email || '未設定ユーザー'

  async function signOutAction() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0f172a',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'rgba(15,23,42,0.92)',
          borderBottom: '1px solid #1f2937',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            padding: '12px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            color: '#e5e7eb',
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Yu Gothic", sans-serif',
          }}
        >
          <div>
            <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>
              ログイン中
            </p>
            <p style={{ margin: '4px 0 0', fontWeight: 800 }}>
              {displayName}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-block',
                background: '#1d4ed8',
                color: '#ffffff',
                padding: '6px 10px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              権限: {roleLabelMap[role]}
            </span>

            <form action={signOutAction}>
              <button
                type="submit"
                style={{
                  border: 'none',
                  background: '#374151',
                  color: '#ffffff',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ログアウト
              </button>
            </form>
          </div>
        </div>
      </header>

      {children}
    </div>
  )
}

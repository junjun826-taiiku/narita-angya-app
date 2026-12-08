import Link from 'next/link'

export default function ForbiddenPage() {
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
          maxWidth: '560px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '20px',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 8px', color: '#94a3b8' }}>アクセス制限</p>
        <h1 style={{ margin: '0 0 12px', fontSize: '32px', fontWeight: 800 }}>
          この画面を操作する権限がありません
        </h1>
        <p style={{ margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.7 }}>
          閲覧専用アカウントの可能性があります。必要なら行脚担当または管理者に確認してください。
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/next-preview"
            style={{
              display: 'inline-block',
              padding: '12px 18px',
              borderRadius: '12px',
              background: '#2563eb',
              color: '#ffffff',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            Next.jsトップへ戻る
          </Link>
          <Link
            href="/login"
            style={{
              display: 'inline-block',
              padding: '12px 18px',
              borderRadius: '12px',
              background: '#374151',
              color: '#ffffff',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            ログイン画面へ
          </Link>
        </div>
      </div>
    </main>
  )
}

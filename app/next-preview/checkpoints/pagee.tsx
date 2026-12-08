'use client'

import Link from 'next/link'
import { useEffect, useState, type CSSProperties } from 'react'
import { createClient } from '../../../lib/supabase/client'

type Checkpoint = {
  id: string
  name: string
  segment: string
  note: string
}

type LatestRecord = {
  checkpoint_id: string
  actual_time: string | null
  status: string | null
  memo: string | null
  updated_by: string | null
  updated_at: string | null
}

const checkpoints: Checkpoint[] = [
  { id: '1', name: '津田沼キャンパス出発', segment: '出発', note: 'スタート地点' },
  { id: '2', name: '歩道橋下', segment: '序盤', note: '安全確認ポイント' },
  { id: '3', name: '富士そば前', segment: '序盤', note: '通過確認' },
  { id: '4', name: '第1休憩所出発', segment: '中盤', note: '再出発確認' },
  { id: '5', name: 'ベイシア佐倉店前', segment: '中盤', note: '進行確認' },
  { id: '6', name: '第2休憩所到着', segment: '後半', note: '到着報告地点' },
  { id: '7', name: 'Sun Lucky周辺', segment: '終盤', note: '成田市内進入後' },
  { id: '8', name: '京成成田駅東口ロータリー周辺', segment: '終盤', note: 'ゴール直前' },
]

function getStatusColor(status: string | null | undefined) {
  if (status === '正常') return '#16a34a'
  if (status === '確認待ち') return '#f59e0b'
  if (status === '遅れ') return '#ef4444'
  return '#64748b'
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return '未更新'
  return new Date(value).toLocaleString('ja-JP')
}

export default function Pagee() {
  const supabase = createClient()

  const [latestMap, setLatestMap] = useState<Record<string, LatestRecord>>({})
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchLatest = async () => {
      setLoading(true)
      setMessage('')

      const { data, error } = await supabase
        .from('checkpoint_latest')
        .select('checkpoint_id, actual_time, status, memo, updated_by, updated_at')
        .order('updated_at', { ascending: false })

      if (error) {
        setMessage(`読込エラー: ${error.message}`)
        setLoading(false)
        return
      }

      const rows = (data ?? []) as LatestRecord[]
      const map: Record<string, LatestRecord> = {}

      for (const row of rows) {
        if (!map[row.checkpoint_id]) {
          map[row.checkpoint_id] = row
        }
      }

      setLatestMap(map)
      setLoading(false)
    }

    fetchLatest()
  }, [])

  return (
    <main style={mainStyle}>
      <div style={containerStyle}>
        <section style={cardStyle}>
          <p style={subLabelStyle}>Next.js プレビュー版 / チェックポイント一覧</p>
          <h1 style={titleStyle}>チェックポイント一覧</h1>
          <p style={descriptionStyle}>
            各チェックポイントの最新状態を一覧で確認する画面です。詳細ページから保存した内容がここに反映されます。
          </p>

          <div style={buttonRowStyle}>
            <Link href="/next-preview" style={secondaryLinkStyle}>
              Next.jsトップへ戻る
            </Link>
            <Link href="/next-preview/itinerary" style={greenLinkStyle}>
              行程表へ
            </Link>
            <Link href="/next-preview/history" style={purpleLinkStyle}>
              履歴へ
            </Link>
            <Link href="/narita.html" style={primaryLinkStyle}>
              現在のHTML版を開く
            </Link>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={sectionTitleStyle}>このページで確認すること</h2>
          <ul style={listStyle}>
            <li>各チェックポイントの最新状態</li>
            <li>実績時刻</li>
            <li>更新者</li>
            <li>最終更新時刻</li>
          </ul>
        </section>

        {loading ? (
          <section style={cardStyle}>
            <p style={{ margin: 0, color: '#cbd5e1' }}>読み込み中...</p>
          </section>
        ) : null}

        {!loading && message ? (
          <section style={cardStyle}>
            <p style={{ margin: 0, color: '#fca5a5', fontWeight: 700 }}>{message}</p>
          </section>
        ) : null}

        <section style={gridStyle}>
          {checkpoints.map((checkpoint) => {
            const latest = latestMap[checkpoint.id]
            const status = latest?.status ?? '確認待ち'

            return (
              <div key={checkpoint.id} style={cardStyle}>
                <div style={cardHeaderStyle}>
                  <div>
                    <p style={smallMutedStyle}>チェックポイント {checkpoint.id}</p>
                    <h3 style={cardTitleStyle}>{checkpoint.name}</h3>
                  </div>

                  <span
                    style={{
                      display: 'inline-block',
                      background: getStatusColor(status),
                      color: '#ffffff',
                      padding: '6px 10px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    {status}
                  </span>
                </div>

                <div style={infoGridStyle}>
                  <InfoRow label="区分" value={checkpoint.segment} />
                  <InfoRow label="メモ" value={latest?.memo || checkpoint.note} />
                  <InfoRow label="実績時刻" value={latest?.actual_time || '未入力'} />
                  <InfoRow label="更新者" value={latest?.updated_by || '未更新'} />
                  <InfoRow label="最終更新" value={formatDateTime(latest?.updated_at)} />
                </div>

                <div style={{ marginTop: '18px' }}>
                  <Link
                    href={`/next-preview/checkpoints/${checkpoint.id}`}
                    style={detailLinkStyle}
                  >
                    詳細を見る
                  </Link>
                </div>
              </div>
            )
          })}
        </section>
      </div>
    </main>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={infoRowStyle}>
      <span style={infoLabelStyle}>{label}</span>
      <span style={infoValueStyle}>{value}</span>
    </div>
  )
}

const mainStyle: CSSProperties = {
  minHeight: '100vh',
  background: '#0f172a',
  color: '#e5e7eb',
  padding: '24px 16px 80px',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Yu Gothic", sans-serif',
}

const containerStyle: CSSProperties = {
  maxWidth: '960px',
  margin: '0 auto',
}

const gridStyle: CSSProperties = {
  display: 'grid',
  gap: '16px',
}

const cardStyle: CSSProperties = {
  background: '#111827',
  border: '1px solid #1f2937',
  borderRadius: '20px',
  padding: '24px',
  boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
  marginBottom: '16px',
}

const cardHeaderStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '16px',
  flexWrap: 'wrap',
  marginBottom: '16px',
}

const subLabelStyle: CSSProperties = {
  margin: '0 0 8px 0',
  fontSize: '13px',
  color: '#94a3b8',
}

const titleStyle: CSSProperties = {
  margin: '0 0 12px 0',
  fontSize: '32px',
  lineHeight: 1.3,
  fontWeight: 800,
  color: '#f8fafc',
}

const sectionTitleStyle: CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: '24px',
  fontWeight: 800,
  color: '#f8fafc',
}

const cardTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: '28px',
  fontWeight: 800,
  color: '#f8fafc',
}

const descriptionStyle: CSSProperties = {
  margin: '0 0 20px 0',
  fontSize: '16px',
  color: '#cbd5e1',
  lineHeight: 1.8,
}

const smallMutedStyle: CSSProperties = {
  margin: '0 0 6px 0',
  fontSize: '13px',
  color: '#94a3b8',
}

const buttonRowStyle: CSSProperties = {
  display: 'flex',
  gap: '12px',
  flexWrap: 'wrap',
}

const primaryLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '12px 18px',
  borderRadius: '12px',
  background: '#2563eb',
  color: '#ffffff',
  textDecoration: 'none',
  fontWeight: 700,
}

const secondaryLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '12px 18px',
  borderRadius: '12px',
  background: '#374151',
  color: '#ffffff',
  textDecoration: 'none',
  fontWeight: 700,
}

const greenLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '12px 18px',
  borderRadius: '12px',
  background: '#0f766e',
  color: '#ffffff',
  textDecoration: 'none',
  fontWeight: 700,
}

const purpleLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '12px 18px',
  borderRadius: '12px',
  background: '#7c3aed',
  color: '#ffffff',
  textDecoration: 'none',
  fontWeight: 700,
}

const detailLinkStyle: CSSProperties = {
  display: 'inline-block',
  background: '#334155',
  color: '#ffffff',
  padding: '10px 14px',
  borderRadius: '10px',
  fontWeight: 700,
  textDecoration: 'none',
}

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: '20px',
  color: '#cbd5e1',
  lineHeight: 1.9,
  fontSize: '16px',
}

const infoGridStyle: CSSProperties = {
  display: 'grid',
  gap: '12px',
}

const infoRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '12px',
  padding: '14px 16px',
  background: '#1e293b',
  borderRadius: '12px',
  border: '1px solid #334155',
  flexWrap: 'wrap',
}

const infoLabelStyle: CSSProperties = {
  color: '#94a3b8',
  fontWeight: 600,
}

const infoValueStyle: CSSProperties = {
  color: '#f8fafc',
  fontWeight: 700,
}




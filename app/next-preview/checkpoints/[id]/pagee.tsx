'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { createClient } from '../../../../lib/supabase/client'

type PageeProps = {
  id: string
}

type Checkpoint = {
  id: string
  name: string
  segment: string
  note: string
  plannedTime: string
  detail: string
}

type LatestRecord = {
  checkpoint_id: string
  checkpoint_name: string | null
  actual_time: string | null
  status: string | null
  memo: string | null
  updated_by: string | null
  updated_at: string | null
}

const checkpoints: Checkpoint[] = [
  {
    id: '1',
    name: '津田沼キャンパス出発',
    segment: '出発',
    note: 'スタート地点',
    plannedTime: '19:30',
    detail: '行脚開始地点です。出発時刻と班の動き出しを確認します。',
  },
  {
    id: '2',
    name: '歩道橋下',
    segment: '序盤',
    note: '安全確認ポイント',
    plannedTime: '20:10',
    detail: '序盤の安全確認ポイントです。通過状況の確認に使います。',
  },
  {
    id: '3',
    name: '富士そば前',
    segment: '序盤',
    note: '通過確認',
    plannedTime: '20:40',
    detail: '班ごとの通過時刻を確認するポイントです。',
  },
  {
    id: '4',
    name: '第1休憩所出発',
    segment: '中盤',
    note: '再出発確認',
    plannedTime: '22:00',
    detail: '休憩後の再出発状況を把握する地点です。',
  },
  {
    id: '5',
    name: 'ベイシア佐倉店前',
    segment: '中盤',
    note: '進行確認',
    plannedTime: '00:10',
    detail: '進行の遅れやばらつきを確認するための地点です。',
  },
  {
    id: '6',
    name: '第2休憩所到着',
    segment: '後半',
    note: '到着報告地点',
    plannedTime: '02:00',
    detail: '後半戦前の重要な到着確認ポイントです。',
  },
  {
    id: '7',
    name: 'Sun Lucky周辺',
    segment: '終盤',
    note: '成田市内進入後',
    plannedTime: '04:40',
    detail: '終盤の位置確認と進行状況確認に使います。',
  },
  {
    id: '8',
    name: '京成成田駅東口ロータリー周辺',
    segment: '終盤',
    note: 'ゴール直前',
    plannedTime: '05:30',
    detail: 'ゴール直前の最終確認地点です。',
  },
]

function getStatusColor(status: string) {
  if (status === '正常') return '#16a34a'
  if (status === '確認待ち') return '#f59e0b'
  if (status === '遅れ') return '#ef4444'
  return '#64748b'
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return '未保存'
  return new Date(value).toLocaleString('ja-JP')
}

export default function Pagee({ id }: PageeProps) {
  const supabase = useMemo(() => createClient(), [])
  const checkpoint = useMemo(() => checkpoints.find((c) => c.id === id), [id])

  const [actualTime, setActualTime] = useState('')
  const [status, setStatus] = useState('確認待ち')
  const [memo, setMemo] = useState('')
  const [updatedBy, setUpdatedBy] = useState('行脚担当')
  const [lastSavedAt, setLastSavedAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!checkpoint) {
      setLoading(false)
      return
    }

    const loadLatest = async () => {
      setLoading(true)
      setMessage('')

      const { data, error } = await supabase
        .from('checkpoint_latest')
        .select('checkpoint_id, checkpoint_name, actual_time, status, memo, updated_by, updated_at')
        .eq('checkpoint_id', id)
        .maybeSingle<LatestRecord>()

      if (error) {
        setMessage(`読込エラー: ${error.message}`)
        setLoading(false)
        return
      }

      if (data) {
        setActualTime(data.actual_time ?? '')
        setStatus(data.status ?? '確認待ち')
        setMemo(data.memo ?? '')
        setUpdatedBy(data.updated_by ?? '行脚担当')
        setLastSavedAt(formatDateTime(data.updated_at))
      } else {
        setActualTime('')
        setStatus('確認待ち')
        setMemo('')
        setUpdatedBy('行脚担当')
        setLastSavedAt('未保存')
      }

      setLoading(false)
    }

    loadLatest()
  }, [checkpoint, id, supabase])

  const handleSave = async () => {
    if (!checkpoint) return

    setSaving(true)
    setMessage('')

    const nowIso = new Date().toISOString()

    const historyPayload = {
      checkpoint_id: checkpoint.id,
      checkpoint_name: checkpoint.name,
      actual_time: actualTime || null,
      status,
      memo: memo || null,
      updated_by: updatedBy || '未設定',
      updated_at: nowIso,
    }

    const latestPayload = {
      checkpoint_id: checkpoint.id,
      checkpoint_name: checkpoint.name,
      actual_time: actualTime || null,
      status,
      memo: memo || null,
      updated_by: updatedBy || '未設定',
      updated_at: nowIso,
    }

    const { error: historyError } = await supabase
      .from('checkpoint_records')
      .insert([historyPayload])

    if (historyError) {
      setMessage(`履歴保存エラー: ${historyError.message}`)
      setSaving(false)
      return
    }

    const { error: latestError } = await supabase
      .from('checkpoint_latest')
      .upsert(latestPayload, {
        onConflict: 'checkpoint_id',
      })

    if (latestError) {
      setMessage(`最新値保存エラー: ${latestError.message}`)
      setSaving(false)
      return
    }

    setLastSavedAt(new Date(nowIso).toLocaleString('ja-JP'))
    setMessage('保存しました')
    setSaving(false)
  }

  if (!checkpoint) {
    return (
      <main style={mainStyle}>
        <div style={containerStyle}>
          <section style={cardStyle}>
            <p style={subLabelStyle}>Next.js プレビュー版 / チェックポイント詳細</p>
            <h1 style={titleStyle}>該当するチェックポイントが見つかりません</h1>
            <div style={buttonRowStyle}>
              <Link href="/next-preview/checkpoints" style={secondaryLinkStyle}>
                一覧へ戻る
              </Link>
              <Link href="/next-preview" style={primaryLinkStyle}>
                Next.jsトップへ戻る
              </Link>
            </div>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main style={mainStyle}>
      <div style={containerStyle}>
        <section style={cardStyle}>
          <p style={subLabelStyle}>Next.js プレビュー版 / チェックポイント詳細</p>
          <h1 style={titleStyle}>{checkpoint.name}</h1>
          <p style={descriptionStyle}>
            HTML版を壊さずに、詳細画面だけを Next.js 側へ切り出した確認ページです。
          </p>

          <div style={buttonRowStyle}>
            <Link href="/next-preview/checkpoints" style={secondaryLinkStyle}>
              一覧へ戻る
            </Link>
            <Link href="/next-preview" style={darkLinkStyle}>
              Next.jsトップへ戻る
            </Link>
            <Link href="/narita.html" style={primaryLinkStyle}>
              現在のHTML版を開く
            </Link>
          </div>
        </section>

        <section style={gridStyle}>
          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>基本情報</h2>
            <div style={infoGridStyle}>
              <InfoRow label="チェックポイントID" value={checkpoint.id} />
              <InfoRow label="名称" value={checkpoint.name} />
              <InfoRow label="区分" value={checkpoint.segment} />
              <InfoRow label="メモ" value={checkpoint.note} />
              <InfoRow label="予定時刻" value={checkpoint.plannedTime} />
            </div>
          </div>

          <div style={cardStyle}>
            <h2 style={sectionTitleStyle}>詳細説明</h2>
            <p style={descriptionStyle}>{checkpoint.detail}</p>
          </div>

          <div style={cardStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
                alignItems: 'center',
                flexWrap: 'wrap',
                marginBottom: '16px',
              }}
            >
              <h2 style={{ ...sectionTitleStyle, marginBottom: 0 }}>入力・保存</h2>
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
                状態: {status}
              </span>
            </div>

            {loading ? (
              <p style={{ color: '#cbd5e1', margin: 0 }}>読み込み中...</p>
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                <Field label="実績時刻">
                  <input
                    type="text"
                    value={actualTime}
                    onChange={(e) => setActualTime(e.target.value)}
                    placeholder="例: 20:15"
                    style={inputStyle}
                  />
                </Field>

                <Field label="状態">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="確認待ち">確認待ち</option>
                    <option value="正常">正常</option>
                    <option value="遅れ">遅れ</option>
                  </select>
                </Field>

                <Field label="更新者">
                  <input
                    type="text"
                    value={updatedBy}
                    onChange={(e) => setUpdatedBy(e.target.value)}
                    placeholder="例: 行脚担当 / ポイントマン"
                    style={inputStyle}
                  />
                </Field>

                <Field label="メモ">
                  <textarea
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    placeholder="補足メモ"
                    rows={4}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </Field>

                <div style={infoGridStyle}>
                  <InfoRow label="最終保存" value={lastSavedAt || '未保存'} />
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    border: 'none',
                    background: saving ? '#475569' : '#2563eb',
                    color: '#ffffff',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    fontWeight: 800,
                    fontSize: '16px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                  }}
                >
                  {saving ? '保存中...' : '保存'}
                </button>

                {message ? (
                  <p
                    style={{
                      margin: 0,
                      color: message.includes('エラー') ? '#fca5a5' : '#86efac',
                      lineHeight: 1.7,
                      fontWeight: 700,
                    }}
                  >
                    {message}
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '14px 16px',
        background: '#1e293b',
        borderRadius: '12px',
        border: '1px solid #334155',
        flexWrap: 'wrap',
      }}
    >
      <span style={{ color: '#94a3b8', fontWeight: 600 }}>{label}</span>
      <span style={{ color: '#f8fafc', fontWeight: 700 }}>{value}</span>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: 'grid', gap: '8px' }}>
      <span style={{ color: '#e2e8f0', fontWeight: 700 }}>{label}</span>
      {children}
    </label>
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

const descriptionStyle: CSSProperties = {
  margin: '0 0 20px 0',
  fontSize: '16px',
  color: '#cbd5e1',
  lineHeight: 1.8,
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

const darkLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '12px 18px',
  borderRadius: '12px',
  background: '#1d4ed8',
  color: '#ffffff',
  textDecoration: 'none',
  fontWeight: 700,
}

const inputStyle: CSSProperties = {
  width: '100%',
  background: '#0f172a',
  color: '#f8fafc',
  border: '1px solid #334155',
  borderRadius: '12px',
  padding: '12px 14px',
  fontSize: '16px',
  outline: 'none',
  boxSizing: 'border-box',
}

const infoGridStyle: CSSProperties = {
  display: 'grid',
  gap: '12px',
}




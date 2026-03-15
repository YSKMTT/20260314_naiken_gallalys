import { useMemo, useState } from 'react'
import './App.css'
import {
  allInspectionItems,
  checklistContent,
  statusOptions,
  type InspectionItem,
  type InspectionRecord,
  type InspectionStatus,
} from './data/checklist'

const STORAGE_KEY = 'naiken-gallery-checklist-v1'

type RecordsMap = Record<string, InspectionRecord>

const loadRecords = (): RecordsMap => {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as RecordsMap) : {}
  } catch {
    return {}
  }
}

const getStatus = (records: RecordsMap, itemId: string): InspectionStatus =>
  records[itemId]?.status ?? 'unchecked'

const getNote = (records: RecordsMap, itemId: string): string =>
  records[itemId]?.note ?? ''

const summarizeRecommendation = (records: RecordsMap) => {
  const statuses = allInspectionItems.map((item) => ({
    item,
    status: getStatus(records, item.id),
  }))

  const criticalDanger = statuses.filter(
    ({ item, status }) => item.priority === 'critical' && status === 'danger',
  ).length
  const criticalWatch = statuses.filter(
    ({ item, status }) => item.priority === 'critical' && status === 'watch',
  ).length
  const totalDanger = statuses.filter(({ status }) => status === 'danger').length
  const totalWatch = statuses.filter(({ status }) => status === 'watch').length
  const checked = statuses.filter(
    ({ status }) => status !== 'unchecked' && status !== 'na',
  ).length

  if (criticalDanger >= 1 || totalDanger >= 3) {
    return {
      label: '撤退寄り',
      tone: 'danger',
      message:
        '重大項目で危険が出ています。現地の印象だけでも次に進めにくい状態です。',
    } as const
  }

  if (totalDanger >= 1 || criticalWatch >= 1 || totalWatch >= 4) {
    return {
      label: '要注意だが保留',
      tone: 'watch',
      message: '気になる点が積み上がっています。追加見積もりや再確認前提で保留が妥当です。',
    } as const
  }

  if (checked >= 6) {
    return {
      label: '進めてよい',
      tone: 'good',
      message: '致命傷はまだ少なめです。プロ確認を前提に、次の検討へ進める余地があります。',
    } as const
  }

  return {
    label: '判定待ち',
    tone: 'neutral',
    message: '主要項目の入力がまだ少ないので、外回りと水回りから先に埋めてください。',
  } as const
}

const buildExportPayload = (records: RecordsMap) => ({
  exportedAt: new Date().toISOString(),
  title: checklistContent.title,
  records,
  summary: summarizeRecommendation(records),
})

const countStatuses = (records: RecordsMap, items: InspectionItem[]) =>
  items.reduce(
    (acc, item) => {
      const status = getStatus(records, item.id)
      acc[status] += 1
      return acc
    },
    {
      unchecked: 0,
      ok: 0,
      watch: 0,
      danger: 0,
      na: 0,
    } satisfies Record<InspectionStatus, number>,
  )

function App() {
  const [records, setRecords] = useState<RecordsMap>(loadRecords)

  const overallCounts = useMemo(
    () => countStatuses(records, allInspectionItems),
    [records],
  )
  const recommendation = useMemo(() => summarizeRecommendation(records), [records])
  const completedCount =
    overallCounts.ok + overallCounts.watch + overallCounts.danger
  const progressRate = Math.round((completedCount / allInspectionItems.length) * 100)

  const updateRecord = (
    itemId: string,
    nextPatch: Partial<InspectionRecord>,
  ) => {
    setRecords((current) => {
      const next = {
        ...current,
        [itemId]: {
          status: current[itemId]?.status ?? 'unchecked',
          note: current[itemId]?.note ?? '',
          ...nextPatch,
        },
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(buildExportPayload(records), null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `naiken-check-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    if (!window.confirm('記録をすべて消して最初からやり直しますか。')) {
      return
    }

    window.localStorage.removeItem(STORAGE_KEY)
    setRecords({})
  }

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <p className="eyebrow">Field note / naiken screening</p>
        <h1>{checklistContent.title}</h1>
        <p className="hero-copy">{checklistContent.subtitle}</p>
        <p className="hero-purpose">{checklistContent.purpose}</p>

        <div className="hero-grid">
          <section className="hero-card recommendation-card">
            <span className={`pill pill-${recommendation.tone}`}>{recommendation.label}</span>
            <strong>{recommendation.message}</strong>
            <p>
              危険 {overallCounts.danger}件 / 気になる {overallCounts.watch}件 / 完了{' '}
              {completedCount}/{allInspectionItems.length}
            </p>
          </section>

          <section className="hero-card">
            <p className="mini-heading">持ち物</p>
            <ul className="token-list">
              {checklistContent.quickKit.map((item) => (
                <li key={item.id}>
                  {item.label}
                  {item.optional ? ' 任意' : ''}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="flow-panel">
          <div>
            <p className="mini-heading">見る順番</p>
            <div className="flow-strip">
              {checklistContent.sections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="flow-chip">
                  <span>{section.stepLabel}</span>
                  {section.title}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mini-heading">今回の重点</p>
            <div className="focus-list">
              {checklistContent.keyFocuses.map((focus) => (
                <span key={focus} className="focus-chip">
                  {focus}
                </span>
              ))}
            </div>
          </div>
        </section>

        <p className="photo-rule">{checklistContent.photoRule}</p>
      </header>

      <main className="content-stack">
        {checklistContent.sections.map((section) => {
          const sectionCounts = countStatuses(records, section.items)
          return (
            <section key={section.id} id={section.id} className="section-panel">
              <div className="section-header">
                <div>
                  <p className="section-step">{section.stepLabel}</p>
                  <h2>{section.title}</h2>
                </div>
                <div className="section-badges">
                  <span className="section-badge neutral">
                    未確認 {sectionCounts.unchecked}
                  </span>
                  <span className="section-badge watch">
                    気になる {sectionCounts.watch}
                  </span>
                  <span className="section-badge danger">
                    危険 {sectionCounts.danger}
                  </span>
                </div>
              </div>

              <p className="section-intro">{section.intro}</p>
              <p className="section-focus">{section.focus}</p>

              <div className="item-grid">
                {section.items.map((item) => {
                  const status = getStatus(records, item.id)
                  return (
                    <article
                      key={item.id}
                      className={`item-card priority-${item.priority} status-${status}`}
                    >
                      <div className="item-topline">
                        <div>
                          <span className="item-kicker">
                            {item.priority === 'critical' ? '重要' : '確認'}
                          </span>
                          <h3>{item.title}</h3>
                        </div>
                        <span className="item-short">{item.shortLabel}</span>
                      </div>

                      <div className="item-block">
                        <p className="mini-heading">何を見るか</p>
                        <ul>
                          {item.whatToCheck.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="item-block danger-block">
                        <p className="mini-heading">危ない見え方</p>
                        <ul>
                          {item.dangerSigns.map((sign) => (
                            <li key={sign}>{sign}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="item-block">
                        <p className="mini-heading">その意味</p>
                        <p>{item.whyItMatters}</p>
                      </div>

                      {item.askAgent?.length ? (
                        <div className="item-block ask-block">
                          <p className="mini-heading">その場で聞く</p>
                          <ul>
                            {item.askAgent.map((question) => (
                              <li key={question}>{question}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      <div className="status-row" role="radiogroup" aria-label={`${item.title}の状態`}>
                        {statusOptions.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            className={`status-button tone-${option.tone} ${
                              status === option.value ? 'is-active' : ''
                            }`}
                            onClick={() =>
                              updateRecord(item.id, {
                                status: option.value,
                              })
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>

                      <label className="note-field">
                        <span>メモ</span>
                        <textarea
                          value={getNote(records, item.id)}
                          onChange={(event) =>
                            updateRecord(item.id, { note: event.target.value })
                          }
                          placeholder="部屋名、場所、補修跡、写真番号など"
                          rows={3}
                        />
                      </label>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}

        <section className="section-panel compact-panel">
          <div className="section-header">
            <div>
              <p className="section-step">ASK</p>
              <h2>仲介に聞く</h2>
            </div>
          </div>
          <div className="simple-list">
            {checklistContent.questionsForAgent.map((question) => (
              <article key={question} className="simple-card">
                <p>{question}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-panel compact-panel">
          <div className="section-header">
            <div>
              <p className="section-step">JUDGE</p>
              <h2>その場の3段階基準</h2>
            </div>
          </div>
          <div className="rule-grid">
            {checklistContent.screeningRules.map((rule) => (
              <article key={rule.id} className="rule-card">
                <h3>{rule.label}</h3>
                <ul>
                  {rule.conditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="dock">
        <div className="dock-progress">
          <div>
            <p className="mini-heading">進捗</p>
            <strong>{progressRate}%</strong>
          </div>
          <div className="progress-bar" aria-hidden="true">
            <span style={{ width: `${progressRate}%` }} />
          </div>
        </div>
        <div className="dock-summary">
          <span className={`pill pill-${recommendation.tone}`}>{recommendation.label}</span>
          <p>危険 {overallCounts.danger} / 気になる {overallCounts.watch}</p>
        </div>
        <div className="dock-actions">
          <button type="button" className="secondary-action" onClick={handleExport}>
            記録を保存
          </button>
          <button type="button" className="ghost-action" onClick={handleReset}>
            リセット
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App

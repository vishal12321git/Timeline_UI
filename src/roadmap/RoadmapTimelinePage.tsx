import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { Enabler, Priority } from './enablerData'
import { initialEnablers } from './enablerData'
import './RoadmapTimelinePage.css'
import 'vis-timeline/styles/vis-timeline-graph2d.css'

type ViewBy = 'month' | 'quarter' | 'week'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type VisTimeline = any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type VisDataSet<T> = any

interface TimelineApi {
  timeline: VisTimeline
  items: VisDataSet<unknown>
  groups: VisDataSet<unknown>
}

function calculateDurationInDays(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const msPerDay = 1000 * 60 * 60 * 24
  const diff = end.getTime() - start.getTime()
  if (Number.isNaN(diff)) return 0
  return Math.max(1, Math.round(diff / msPerDay) + 1)
}

function getPriorityClass(priority: Priority): string {
  return `priority-${priority.toLowerCase()}`
}

function buildTooltip(enabler: Enabler): string {
  const durationInDays = calculateDurationInDays(
    enabler.startDate,
    enabler.endDate,
  )

  return `
    <div class="task-tooltip">
      <div class="task-tooltip-title">${enabler.enablerName}</div>
      <div>Start date: ${enabler.startDate}</div>
      <div>End date: ${enabler.endDate}</div>
      <div>Duration: ${durationInDays} days</div>
    </div>
  `
}

function getTimelineOptions(viewBy: ViewBy) {
  const base = {
    editable: {
      updateTime: true,
      updateGroup: true,
    },
    // Allow overlapping items in the same group to stack vertically
    stack: true,
    groupHeightMode: 'fixed' as const,
    groupHeight: 40,
    margin: {
      item: 10,
      axis: 20,
    },
    orientation: 'top',
    zoomKey: 'ctrlKey',
    tooltip: {
      followMouse: true,
    },
  }

  if (viewBy === 'week') {
    return {
      ...base,
      timeAxis: {
        scale: 'week',
        step: 1,
        format: {
          minorLabels: {
            week: 'MMM D',
          },
          majorLabels: {
            week: 'YYYY',
            year: 'YYYY',
          },
        },
      },
    }
  }

  if (viewBy === 'quarter') {
    return {
      ...base,
      timeAxis: {
        scale: 'month',
        step: 3,
        format: {
          minorLabels: {
            month: 'MMM',
          },
          majorLabels: {
            month: 'YYYY',
            year: 'YYYY',
          },
        },
      },
    }
  }

  return {
    ...base,
    timeAxis: {
      scale: 'month',
      step: 1,
      format: {
        // Month pills show short month name
        minorLabels: {
          month: 'MMM',
        },
        // Separate row for year so it stays readable
        majorLabels: {
          month: 'YYYY',
          year: 'YYYY',
        },
      },
    },
  }
}

export function RoadmapTimelinePage() {
  const [viewBy, setViewBy] = useState<ViewBy>('month')
  const [enablers, setEnablers] = useState<Enabler[]>(initialEnablers)
  const [rowOrder, setRowOrder] = useState<number[]>(
    () => initialEnablers.map((e) => e.enablerId),
  )
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const apiRef = useRef<TimelineApi | null>(null)

  const orderedEnablers = useMemo(
    () =>
      rowOrder
        .map((id) => enablers.find((e) => e.enablerId === id))
        .filter((e): e is Enabler => Boolean(e)),
    [enablers, rowOrder],
  )

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const itemTemplate = (item: any) => {
    if (!item) return ''

    const wrapper = document.createElement('div')
    wrapper.className = 'task-inner'

    const handle = document.createElement('div')
    handle.className = 'task-handle'

    const row1 = document.createElement('div')
    row1.className = 'task-handle-row'
    const row2 = document.createElement('div')
    row2.className = 'task-handle-row'

    for (let i = 0; i < 3; i += 1) {
      const dot1 = document.createElement('span')
      dot1.className = 'task-handle-dot'
      row1.appendChild(dot1)

      const dot2 = document.createElement('span')
      dot2.className = 'task-handle-dot'
      row2.appendChild(dot2)
    }

    handle.appendChild(row1)
    handle.appendChild(row2)

    const label = document.createElement('div')
    label.className = 'task-label'

    const labelText = document.createElement('span')
    labelText.className = 'task-label-text'
    labelText.textContent = item.enablerName ?? item.content ?? ''
    label.appendChild(labelText)

    const actions = document.createElement('div')
    actions.className = 'task-actions'

    const editBtn = document.createElement('button')
    editBtn.type = 'button'
    editBtn.className = 'task-icon task-icon-edit'

    const dropdownBtn = document.createElement('button')
    dropdownBtn.type = 'button'
    dropdownBtn.className = 'task-icon task-icon-dropdown'

    actions.appendChild(editBtn)
    actions.appendChild(dropdownBtn)

    wrapper.appendChild(handle)
    wrapper.appendChild(label)
    wrapper.appendChild(actions)

    return wrapper
  }

  useEffect(() => {
    let isMounted = true

    async function initTimeline() {
      if (!containerRef.current || apiRef.current) return

      const [{ Timeline, DataSet }] = await Promise.all([
        import('vis-timeline/standalone'),
      ])

      if (!isMounted || !containerRef.current) return

      const groups = new DataSet(
        rowOrder.map((enablerId, index) => ({
          id: index,
          content: `Task ${index + 1}`,
          enablerId,
        })),
      )

      const items = new DataSet(
        enablers.map((enabler) => {
          const group = rowOrder.indexOf(enabler.enablerId)
          return {
            id: enabler.enablerId,
            group,
            start: new Date(enabler.startDate),
            end: new Date(enabler.endDate),
            enablerName: enabler.enablerName,
            title: buildTooltip(enabler),
            className: `task-item ${getPriorityClass(enabler.priority)}`,
          }
        }),
      )

      const options = {
        ...getTimelineOptions(viewBy),
        template: itemTemplate,
      }
      const timeline = new Timeline(containerRef.current, items, groups, options)

      timeline.on('itemmoved', (props: { id: number; start: Date; end: Date; group: number }) => {
        const { id, start, end, group } = props

        setEnablers((prev) =>
          prev.map((enabler) =>
            enabler.enablerId === id
              ? {
                  ...enabler,
                  startDate: start.toISOString().slice(0, 10),
                  endDate: end.toISOString().slice(0, 10),
                }
              : enabler,
          ),
        )

        setRowOrder((prev) => {
          const enablerId = id
          const without = prev.filter((value) => value !== enablerId)
          const next = [...without]
          const clampedIndex = Math.max(0, Math.min(group, next.length))
          next.splice(clampedIndex, 0, enablerId)
          return next
        })
      })

      timeline.on('itemresized', (props: { id: number; start: Date; end: Date }) => {
        const { id, start, end } = props

        setEnablers((prev) =>
          prev.map((enabler) =>
            enabler.enablerId === id
              ? {
                  ...enabler,
                  startDate: start.toISOString().slice(0, 10),
                  endDate: end.toISOString().slice(0, 10),
                }
              : enabler,
          ),
        )
      })

      timeline.on('itemclick', (props: { item: number | null }) => {
        setSelectedId(props.item)
      })

      apiRef.current = {
        timeline,
        items,
        groups,
      }
    }

    void initTimeline()

    return () => {
      isMounted = false
      if (apiRef.current) {
        apiRef.current.timeline.destroy()
        apiRef.current = null
      }
    }
  }, [enablers, rowOrder, viewBy])

  useEffect(() => {
    if (!apiRef.current) return
    const options = {
      ...getTimelineOptions(viewBy),
      template: itemTemplate,
    }
    apiRef.current.timeline.setOptions(options)
  }, [viewBy])

  useEffect(() => {
    if (!apiRef.current) return

    const { items, groups } = apiRef.current

    groups.clear()
    groups.add(
      rowOrder.map((enablerId, index) => ({
        id: index,
        content: `Task ${index + 1}`,
        enablerId,
      })),
    )

    items.clear()
    items.add(
      enablers.map((enabler) => {
        const group = rowOrder.indexOf(enabler.enablerId)
        return {
          id: enabler.enablerId,
          group,
          start: new Date(enabler.startDate),
          end: new Date(enabler.endDate),
          enablerName: enabler.enablerName,
          title: buildTooltip(enabler),
          className: `task-item ${getPriorityClass(enabler.priority)}`,
        }
      }),
    )
  }, [enablers, rowOrder])

  const selectedEnabler = useMemo(
    () => enablers.find((e) => e.enablerId === selectedId) ?? null,
    [enablers, selectedId],
  )

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    if (selectedId == null) return

    setEnablers((prev) =>
      prev.map((enabler) =>
        enabler.enablerId === selectedId
          ? {
              ...enabler,
              enablerName: value,
            }
          : enabler,
      ),
    )
  }

  return (
    <div className="roadmap-page">
      <header className="roadmap-header">
        <button className="back-button" type="button">
          ←
        </button>
        <h1 className="roadmap-title">Roadmap Timeline - 2023</h1>
      </header>

      <section className="roadmap-filters">
        <div className="filter-group">
          <label className="filter-label" htmlFor="value-theme">
            Selected Value Theme (02)
          </label>
          <select id="value-theme" className="filter-select" disabled>
            <option>Awareness</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="capability">
            Selected Capability - Value Stream
          </label>
          <select id="capability" className="filter-select" disabled>
            <option>Disease State Awareness</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="view-by">
            View By
          </label>
          <select
            id="view-by"
            className="filter-select"
            value={viewBy}
            onChange={(event) =>
              setViewBy(event.target.value as ViewBy)
            }
          >
            <option value="month">Month</option>
            <option value="quarter">Quarter</option>
            <option value="week">Week</option>
          </select>
        </div>

        <div className="priority-legend">
          <span className="legend-label">Priority Level</span>
          <span className="legend-pill legend-p1">1</span>
          <span className="legend-pill legend-p2">2</span>
          <span className="legend-pill legend-p3">3</span>
        </div>
      </section>

      <section className="roadmap-tip">
        <span className="tip-label">Tip:</span>
        <span>Please click on Activity name for more details.</span>
      </section>

      <section className="timeline-section">
        <div ref={containerRef} className="timeline-container" />
      </section>

      {selectedEnabler && (
        <section className="selection-panel">
          <div className="selection-header">
            <span className="selection-title">Selected activity</span>
            <span className={`selection-priority ${getPriorityClass(selectedEnabler.priority)}`}>
              {selectedEnabler.priority}
            </span>
          </div>

          <div className="selection-row">
            <label className="selection-label" htmlFor="selected-name">
              Name
            </label>
            <input
              id="selected-name"
              className="selection-input"
              type="text"
              value={selectedEnabler.enablerName}
              onChange={handleNameChange}
            />
          </div>

          <div className="selection-row readonly">
            <span className="selection-label">Dates</span>
            <span className="selection-value">
              {selectedEnabler.startDate} → {selectedEnabler.endDate}
            </span>
          </div>
        </section>
      )}

      <section className="roadmap-footer">
        <span>
          Total activities: <strong>{orderedEnablers.length}</strong>
        </span>
      </section>
    </div>
  )
}


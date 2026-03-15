export type Priority = 'P1' | 'P2' | 'P3'

export interface Enabler {
  coreProblemId: number
  themeId: number
  streamId: number
  enablerId: number
  enablerName: string
  description: string
  benchMark: string
  startDate: string
  endDate: string
  complexity: string
  impact: string
  priority: Priority
  durationInWeek: string
  remainingDuration: string
  isChecked: number
  keyPoints: unknown[]
}

export const initialEnablers: Enabler[] = [
  {
    coreProblemId: 104,
    themeId: 196,
    streamId: 83,
    enablerId: 203,
    enablerName: 'new enabler 02',
    description: 'new enabler 02',
    benchMark: '20',
    startDate: '2025-09-07',
    endDate: '2026-02-22',
    complexity: 'Medium',
    impact: 'High',
    priority: 'P1',
    durationInWeek: '24',
    remainingDuration: '5 Months, 2 weeks, 1 day',
    isChecked: 1,
    keyPoints: [],
  },
  {
    coreProblemId: 104,
    themeId: 196,
    streamId: 83,
    enablerId: 202,
    enablerName: 'new enabler 01',
    description: 'new enabler 01',
    benchMark: '20',
    startDate: '2025-09-07',
    endDate: '2026-01-25',
    complexity: 'Medium',
    impact: 'High',
    priority: 'P3',
    durationInWeek: '20',
    remainingDuration: '4 Months, 2 weeks, 4 days',
    isChecked: 0,
    keyPoints: [],
  },
  {
    coreProblemId: 104,
    themeId: 196,
    streamId: 83,
    enablerId: 204,
    enablerName: 'Infrastructure Set Up',
    description: 'Set up core infrastructure',
    benchMark: '30',
    startDate: '2025-01-15',
    endDate: '2025-04-15',
    complexity: 'High',
    impact: 'High',
    priority: 'P2',
    durationInWeek: '12',
    remainingDuration: '3 Months',
    isChecked: 0,
    keyPoints: [],
  },
  {
    coreProblemId: 104,
    themeId: 196,
    streamId: 83,
    enablerId: 205,
    enablerName: 'Release Preparation',
    description: 'Preparation activities for release',
    benchMark: '16',
    startDate: '2025-06-01',
    endDate: '2025-09-01',
    complexity: 'Medium',
    impact: 'Medium',
    priority: 'P1',
    durationInWeek: '13',
    remainingDuration: '3 Months, 1 day',
    isChecked: 0,
    keyPoints: [],
  },
]


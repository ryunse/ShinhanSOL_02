export interface Slots {
  recipient: string | null
  bankName: string | null
  accountNumber: string | null
  amount: number | null
  withdrawalAccount: string | null
  withdrawalAccountNumber: string | null
  accountHolder: string | null
  transferMemo: string | null
  isScheduled: boolean
  scheduledDate: string | null
}

export interface QuickPick {
  name: string
  bank: string
  accountNumber: string
}

export interface ChatMessage {
  id: number
  role: 'user' | 'agent'
  text?: string
  variant?: 'confirm' | 'complete'
  data?: TransferData
  quickPicks?: QuickPick[]
}

export interface TransferData {
  recipient: string
  bankName: string
  accountNumber: string
  amount: number
  withdrawalAccount: string
  withdrawalAccountNumber: string
  accountHolder: string
  fee: number
  transferMemo?: string
  isScheduled?: boolean
  scheduledDate?: string
}

export interface Candidate {
  name: string
  bank: string
  accountNumber: string
}

export type AgentPhase = 'collecting' | 'selecting' | 'verifying' | 'ready' | 'confirming' | 'complete'

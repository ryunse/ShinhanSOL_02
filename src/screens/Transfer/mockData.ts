export const recentTransfers = [
  { name: '김신한', bank: '신한은행',    accountLast4: '123-456-789123', isFavorite: true  },
  { name: '김신한', bank: 'KB국민은행', accountLast4: '123-456-789123', isFavorite: false },
  { name: '김신한', bank: '카카오뱅크', accountLast4: '123-456-789123', isFavorite: false },
]

export const favoriteGroups = [
  {
    title: '식자재유통거래처',
    items: [
      { name: '대양할인마트',              bank: '신한은행',    accountLast4: '300-541-811111', nickname: '계좌별칭' },
      { name: '김영수(사조식자재영등포)', bank: 'KB국민은행', accountLast4: '300-541-811111', nickname: '사조물류비납입계좌' },
      { name: '김국민',                    bank: '카카오뱅크', accountLast4: '300-541-811111' },
    ],
  },
  {
    title: '물류유통',
    items: [
      { name: '홍길동', bank: '신한은행',   accountLast4: '100-234-567890' },
    ],
  },
  {
    title: '세무노무기장',
    items: [
      { name: '이세무', bank: 'NH농협은행', accountLast4: '201-345-678901' },
      { name: '박노무', bank: '하나은행',   accountLast4: '302-456-789012' },
    ],
  },
]

export const recentBanks = [
  { label: 'NH농협', bank: 'NH농협은행' },
  { label: '대구',   bank: '대구은행'   },
  { label: '하나증권', bank: '하나증권' },
]

export const myPrimaryAccount = '11054188829' // 로그인 사용자 대표 계좌 (mock)

export interface MyAccount {
  id: string
  bankName: string
  maskedNumber: string
  availableBalance: number
}

export const myAccounts: MyAccount[] = [
  { id: 'acc1', bankName: '신한은행',    maskedNumber: '110-541-888**', availableBalance: 1250000 },
  { id: 'acc2', bankName: 'KB국민은행', maskedNumber: '123-456-789**', availableBalance: 380000 },
]

export const SINGLE_TRANSFER_LIMIT = 5000000 // 1회 이체한도 mock (500만원)

export const banks = [
  '신한은행', 'KB국민은행', '우리은행', '하나은행', 'IBK기업은행',
  'NH농협은행', 'SC제일은행', '카카오뱅크', '토스뱅크', '케이뱅크',
  '대구은행', '하나증권',
]

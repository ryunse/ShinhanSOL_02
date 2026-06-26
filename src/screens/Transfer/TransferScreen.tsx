import { useState } from 'react'
import { AppBar } from '../../components/AppBar'
import { TextField } from '../../components/TextField'
import { BankBottomSheet } from '../../components/BankBottomSheet'
import { SegmentControl } from '../../components/SegmentControl'
import { AccountListItem } from '../../components/AccountListItem'
import { AccordionGroup } from '../../components/AccordionGroup'
import { PrimaryButton } from '../../components/PrimaryButton'
import { AlertModal } from '../../components/AlertModal'
import { HelpPopup } from '../../components/HelpPopup'
import { recentTransfers, favoriteGroups, recentBanks, myPrimaryAccount } from './mockData'

const TABS = ['최근이체', '내계좌', '자주쓰는']

const MOCK_NAMES = ['홍길동', '김신한', '이국민', '박하나', '최우리', '정민준', '강서연', '조현우', '윤지호', '한소희']

export interface TransferStep1Slots {
  recipientAccount: string
  recipientBank: string
  recipientName: string
}

interface TransferScreenProps {
  onGoHome?: () => void
  onNext?: (slots: TransferStep1Slots) => void
}

export function TransferScreen({ onGoHome, onNext }: TransferScreenProps) {
  const [activeTab, setActiveTab]           = useState(0)
  const [accountNumber, setAccountNumber]   = useState('')
  const [selectedBank, setSelectedBank]     = useState('')
  const [recipientName, setRecipientName]   = useState('')
  const [nameLoading, setNameLoading]       = useState(false)
  const [accountError, setAccountError]     = useState('')
  const [showAlert, setShowAlert]           = useState(false)
  const [showBankSheet, setShowBankSheet]   = useState(false)
  const [showHelp, setShowHelp]             = useState(false)
  const [showSelfTransfer, setShowSelfTransfer] = useState(false)
  const [expandedGroup, setExpandedGroup]   = useState<string | null>(null)

  const digits = accountNumber.replace(/-/g, '')
  const accountValid = digits.length >= 10 && digits.length <= 16
  const canProceed = accountValid && !accountError && selectedBank.length > 0

  function lookupName(account: string, bank: string) {
    if (!account || !bank) return
    setNameLoading(true)
    setRecipientName('')
    const found = recentTransfers.find(r => r.accountLast4.replace(/-/g, '') === account)
    setTimeout(() => {
      setRecipientName(found?.name ?? MOCK_NAMES[parseInt(account.slice(-1))])
      setNameLoading(false)
    }, 600)
  }

  function handleAccountChange(v: string) {
    const stripped = v.replace(/[^0-9]/g, '')
    setAccountNumber(stripped)
    setAccountError('')
    if (stripped.length === 0) setRecipientName('')
  }

  function handleAccountBlur() {
    if (digits.length > 0 && !accountValid) {
      setAccountError('올바른 계좌번호 자릿수를 확인해 주세요.')
    } else if (accountValid && selectedBank) {
      lookupName(digits, selectedBank)
    }
  }

  function handleBankSelect(bank: string) {
    setSelectedBank(bank)
    if (accountValid) lookupName(digits, bank)
  }

  function handleSelectFromList(bank: string, account: string, name: string) {
    const stripped = account.replace(/-/g, '')
    setSelectedBank(bank)
    setAccountNumber(stripped)
    setRecipientName(name)
    setAccountError('')
  }

  function handleNext() {
    if (!canProceed) return
    if (digits === myPrimaryAccount) {
      setShowSelfTransfer(true)
      return
    }
    onNext?.({ recipientAccount: digits, recipientBank: selectedBank, recipientName })
  }

  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      {/* 앱바 */}
      <AppBar
        title="계좌이체"
        onBack={() => setShowAlert(true)}
        onHelp={() => setShowHelp(true)}
        onHome={onGoHome}
      />

      {/* 스크롤 콘텐츠 */}
      <div className="flex-1 overflow-y-auto min-h-0">

        {/* 입력 영역 */}
        <div className="px-5 pt-8">
          <h1 className="text-title-1 font-bold text-content tracking-korean mb-6">
            누구에게 보낼까요?
          </h1>
          <div className="flex flex-col gap-3 pb-8">
            <TextField
              label="계좌번호 입력"
              value={accountNumber}
              onChange={handleAccountChange}
              onBlur={handleAccountBlur}
              error={accountError}
              inputMode="numeric"
            />
            <button
              onClick={() => setShowBankSheet(true)}
              className={`h-14 w-full border rounded-xl px-4 flex items-center justify-between bg-surface transition-colors ${
                selectedBank ? 'border-border-strong' : 'border-border'
              }`}
            >
              <span className={selectedBank ? 'text-body-1 text-content tracking-korean' : 'text-body-1 text-content-subtle tracking-korean'}>
                {selectedBank || '은행/증권사 선택'}
              </span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-content-subtle"/>
              </svg>
            </button>
            {/* 최근 은행 빠른선택 */}
            <div className="flex gap-1.5">
              {recentBanks.map(({ label, bank }) => (
                <button
                  key={bank}
                  onClick={() => handleBankSelect(bank)}
                  className="flex items-center h-8 px-3 bg-primary-100 rounded-md text-body-2 font-normal text-grey-800 tracking-korean"
                >
                  {label}
                </button>
              ))}
            </div>
            {/* 수취인 실명조회 결과 */}
            {(nameLoading || recipientName) && (
              <div className="px-1">
                {nameLoading ? (
                  <span className="text-body-2 text-content-subtle tracking-korean animate-pulse">수취인 조회 중...</span>
                ) : (
                  <span className="text-body-2 text-content tracking-korean">수취인 {recipientName}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 구분선 */}
        <div className="h-2 bg-surface-raised" />

        {/* 세그먼트 탭 */}
        <div className="pt-8 pb-4">
          <SegmentControl
            tabs={TABS}
            activeIndex={activeTab}
            onChange={i => { setActiveTab(i); setExpandedGroup(null) }}
          />
        </div>

        {/* 최근이체 */}
        {activeTab === 0 && (
          <div>
            {recentTransfers.map((item, i) => (
              <AccountListItem
                key={i}
                name={item.name}
                bank={item.bank}
                accountLast4={item.accountLast4}
                isFavorite={item.isFavorite}
                onSelect={() => handleSelectFromList(item.bank, item.accountLast4, item.name)}
              />
            ))}
          </div>
        )}

        {/* 내계좌 */}
        {activeTab === 1 && (
          <div className="flex items-center justify-center py-16 text-body-2 text-content-subtle tracking-korean">
            내 계좌가 없습니다.
          </div>
        )}

        {/* 자주쓰는 */}
        {activeTab === 2 && (
          <div>
            <div className="flex items-center justify-between px-5 pt-8 pb-3">
              <span className="text-title-3 font-semibold text-content tracking-korean">그룹</span>
              <button className="h-8 px-2 bg-surface border border-border rounded-md text-body-2 text-grey-800">
                관리
              </button>
            </div>
            {favoriteGroups.map(group => (
              <AccordionGroup
                key={group.title}
                title={group.title}
                items={group.items}
                expanded={expandedGroup === group.title}
                onToggle={() =>
                  setExpandedGroup(prev => prev === group.title ? null : group.title)
                }
                onSelectItem={item => handleSelectFromList(item.bank, item.accountLast4, item.name)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 하단 버튼 */}
      <div className="shrink-0 px-5 pt-3 pb-2 bg-surface">
        <PrimaryButton
          label="다음"
          disabled={!canProceed}
          onClick={handleNext}
        />
        <div className="flex justify-center mt-3">
          <div className="w-32 h-1 rounded-full bg-content opacity-20" />
        </div>
      </div>

      {/* 은행/증권사 바텀시트 */}
      <BankBottomSheet
        open={showBankSheet}
        onClose={() => setShowBankSheet(false)}
        onChange={handleBankSelect}
      />

      {/* 도움말 풀팝업 */}
      <HelpPopup
        open={showHelp}
        onClose={() => setShowHelp(false)}
      />

      {/* 이탈 알럿 */}
      <AlertModal
        open={showAlert}
        message="이체를 중단하시겠어요?"
        subMessage="작성된 내용은 저장되지 않습니다."
        confirmLabel="중단"
        cancelLabel="계속 이체"
        onConfirm={() => { setShowAlert(false); onGoHome?.() }}
        onCancel={() => setShowAlert(false)}
      />

      {/* 동일계좌 경고 (SELF_TRANSFER_WARNING) */}
      <AlertModal
        open={showSelfTransfer}
        message="본인 계좌로의 이체입니다."
        subMessage="계속 진행할까요?"
        confirmLabel="계속 이체"
        cancelLabel="취소"
        onConfirm={() => {
          setShowSelfTransfer(false)
          onNext?.({ recipientAccount: digits, recipientBank: selectedBank, recipientName })
        }}
        onCancel={() => setShowSelfTransfer(false)}
      />
    </div>
  )
}

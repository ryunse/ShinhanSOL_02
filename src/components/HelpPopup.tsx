interface HelpPopupProps {
  open: boolean
  onClose: () => void
}

const helpItems = [
  {
    text: '다단계 결재를 이용하는 고객님의 경우, 사용자 권한에 따라 결재요청, 확인, 승인, 반려 업무를 할 수 있습니다.',
    subs: [] as string[],
  },
  {
    text: '업무 권한 및 결재선 설정 등의 업무는 기업인터넷뱅킹의 [뱅킹이용자 관리] 메뉴를 이용해주세요.',
    subs: [],
  },
  {
    text: '최근 이체 : 2011년 5월 이후 정상입금된 계좌가 최근입금순으로 정렬됩니다.',
    subs: [
      '인터넷뱅킹, 모바일뱅킹 등에서 한 모든 이체 내역을 조회할 수 있습니다.',
      '모바일뱅킹(태블릿)에서는 최대 100건까지 조회할 수 있습니다.',
    ],
  },
  {
    text: '출금통장 표기 : 입력한 내용이 출금계좌의 거래내역에 표시됩니다. (한글 최대 7자)',
    subs: [],
  },
  {
    text: '입금통장 표기 : 입력한 내용이 입금계좌의 거래내역에 표기됩니다. (한글 최대 7자)',
    subs: [],
  },
  {
    text: '입금인 코드 : 보낸 사람이 누구인지 알 수 있도록 요구하는 특정 코드입니다.',
    subs: [],
  },
  {
    text: '거래메모 : 거래메모란에 입력하시면 이체 시 이체내역 거래메모에 표기됩니다. (한글 최대 10자)',
    subs: [],
  },
]

export function HelpPopup({ open, onClose }: HelpPopupProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col">

      {/* 상태바 영역 */}
      <div className="h-11 shrink-0" />

      {/* 앱바 */}
      <div className="flex items-center h-12 px-5 border-b border-border shrink-0">
        <span className="flex-1 text-appbar font-medium font-brand text-content tracking-korean">
          도움말
        </span>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center text-content"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* 콘텐츠 */}
      <div className="flex-1 overflow-y-auto min-h-0 px-5 py-5">
        <div className="flex flex-col gap-3">
          {helpItems.map((item, i) => (
            <div key={i} className="flex flex-col gap-1">
              <div className="flex items-start gap-2">
                <span className="text-body-1 text-content shrink-0 leading-body">•</span>
                <p className="text-body-1 text-content leading-body tracking-korean">{item.text}</p>
              </div>
              {item.subs.map((sub, j) => (
                <div key={j} className="flex items-start gap-1 pl-4">
                  <span className="text-body-2 text-content-subtle shrink-0 leading-caption">-</span>
                  <p className="text-body-2 text-content-subtle leading-caption tracking-korean">{sub}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

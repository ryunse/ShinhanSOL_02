interface HomeScreenProps {
  onAiTransfer: () => void
  onTransfer: () => void
}

export function HomeScreen({ onAiTransfer, onTransfer }: HomeScreenProps) {
  return (
    <div className="flex flex-col h-full bg-surface">

      {/* 상태바 */}
      <div className="h-11 flex items-center justify-between px-5 shrink-0">
        <span className="text-caption-1 font-semibold text-content">9:41</span>
        <span className="text-caption-2 font-semibold text-content">100%</span>
      </div>

      {/* 헤더 */}
      <div className="px-5 pt-6 pb-4 shrink-0">
        <p className="text-body-2 text-content-subtle tracking-korean mb-1">ShinhanSOL 기업</p>
        <h1 className="text-title-1 font-bold text-content tracking-korean">이체 서비스</h1>
      </div>

      {/* 메뉴 */}
      <div className="px-5 flex-1 flex flex-col gap-3 overflow-y-auto min-h-0">

        {/* AI이체 — featured */}
        <button
          onClick={onAiTransfer}
          className="w-full bg-primary rounded-2xl p-6 text-left"
        >
          <div className="flex items-start justify-between mb-4">
            <span className="inline-flex items-center h-6 px-2.5 bg-content-inverse/20 rounded-full text-caption-1 text-content-inverse font-semibold tracking-korean">
              NEW
            </span>
            <div className="w-10 h-10 rounded-full bg-content-inverse/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="8" stroke="white" strokeWidth="1.5"/>
                <path d="M7 10.5h6M7 7.5h4M7 13.5h3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
          <h2 className="text-title-2 font-semibold text-content-inverse tracking-korean mb-1">AI이체</h2>
          <p className="text-body-2 text-content-inverse opacity-80 tracking-korean leading-body">
            자연어로 말씀해 주시면 이체 정보를 입력해 드려요
          </p>
        </button>

        {/* 일반이체 */}
        <button
          onClick={onTransfer}
          className="w-full bg-surface border border-border rounded-2xl p-5 text-left flex items-center justify-between"
        >
          <div>
            <h2 className="text-title-3 font-semibold text-content tracking-korean mb-0.5">일반이체</h2>
            <p className="text-body-2 text-content-subtle tracking-korean">계좌번호로 직접 이체</p>
          </div>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-content-subtle"/>
          </svg>
        </button>

      </div>

      {/* 홈바 */}
      <div className="h-8 flex items-center justify-center shrink-0">
        <div className="w-32 h-1 rounded-full bg-content opacity-20" />
      </div>

    </div>
  )
}

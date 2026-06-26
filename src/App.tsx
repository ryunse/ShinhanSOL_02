import { useState } from 'react'
import { HomeScreen } from './screens/Home/HomeScreen'
import { TransferScreen } from './screens/Transfer/TransferScreen'
import { TransferAmountScreen } from './screens/Transfer/TransferAmountScreen'
import { AiTransferScreen } from './screens/AiTransfer/AiTransferScreen'
import { TransferAuthScreen } from './screens/AiTransfer/TransferAuthScreen'
import type { TransferData } from './screens/AiTransfer/types'
import type { TransferStep1Slots } from './screens/Transfer/TransferScreen'

type Screen = 'home' | 'ai-transfer' | 'transfer' | 'transfer-amount' | 'auth'

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [transferData, setTransferData] = useState<TransferData | null>(null)
  const [step1Slots, setStep1Slots] = useState<TransferStep1Slots | null>(null)
  const [authCompleted, setAuthCompleted] = useState(false)

  function goHome() {
    setScreen('home')
    setTransferData(null)
    setStep1Slots(null)
    setAuthCompleted(false)
  }

  return (
    <div className="h-screen bg-surface-raised flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-sm h-full bg-surface shadow-base overflow-hidden border-x border-border relative">

        {/* 홈 */}
        {screen === 'home' && (
          <HomeScreen
            onAiTransfer={() => { setAuthCompleted(false); setScreen('ai-transfer') }}
            onTransfer={() => setScreen('transfer')}
          />
        )}

        {/* 일반이체 — Step 1: 입금대상 */}
        {screen === 'transfer' && (
          <TransferScreen
            onGoHome={goHome}
            onNext={slots => { setStep1Slots(slots); setScreen('transfer-amount') }}
          />
        )}

        {/* 일반이체 — Step 2: 이체금액 */}
        {screen === 'transfer-amount' && step1Slots && (
          <TransferAmountScreen
            step1={step1Slots}
            onNext={_slots => { /* TODO: N_TR_010103 이체확인 */ }}
            onBack={() => setScreen('transfer')}
            onGoHome={goHome}
          />
        )}

        {/* AI이체 — auth 중에도 DOM에 유지 (visibility: hidden) */}
        {(screen === 'ai-transfer' || screen === 'auth') && (
          <div className={`absolute inset-0 flex flex-col ${screen === 'auth' ? 'invisible pointer-events-none' : ''}`}>
            <AiTransferScreen
              authCompleted={authCompleted}
              onRequestAuth={data => { setTransferData(data); setAuthCompleted(false); setScreen('auth') }}
              onBack={goHome}
            />
          </div>
        )}

        {/* 인증 — AI이체 위에 오버레이 */}
        {screen === 'auth' && (
          <div className="absolute inset-0 flex flex-col">
            <TransferAuthScreen
              data={transferData!}
              onComplete={() => { setAuthCompleted(true); setScreen('ai-transfer') }}
              onBack={() => setScreen('ai-transfer')}
            />
          </div>
        )}

      </div>
    </div>
  )
}

export default App

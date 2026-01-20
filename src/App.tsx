import { useState } from 'react'
import { SuccessScreen, TransferCard } from '@/components/transfer'

type Screen = 'form' | 'success'

const App = () => {
  const [screen, setScreen] = useState<Screen>('form')

  const handleSubmitSuccess = () => {
    setScreen('success')
  }

  const handleNewRequest = () => {
    setScreen('form')
  }

  const handleViewTransaction = () => {
    // View transaction functionality out of scope for this project
    console.log('View transaction clicked')
  }

  return (
    <div
      className="min-h-screen flex justify-center pt-[50px]"
      style={{ background: 'var(--color-gradient-background)' }}
    >
      {screen === 'form' ? (
        <TransferCard onSubmitSuccess={handleSubmitSuccess} />
      ) : (
        <SuccessScreen onNewRequest={handleNewRequest} onViewTransaction={handleViewTransaction} />
      )}
    </div>
  )
}

export default App

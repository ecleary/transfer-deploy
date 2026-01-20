import { useRef, useState } from 'react'
import { StartOverDialog } from './StartOverDialog'
import type { TransferFormHandle } from './TransferForm'
import { TransferForm } from './TransferForm'

type TransferCardProps = {
  onSubmitSuccess: () => void
}

export const TransferCard = ({ onSubmitSuccess }: TransferCardProps) => {
  const formRef = useRef<TransferFormHandle>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showStartOverDialog, setShowStartOverDialog] = useState(false)

  const handleStartOver = () => {
    formRef.current?.reset()
    setShowStartOverDialog(false)
  }

  return (
    <>
      <div className="w-[1190px] mx-auto">
        <TransferForm
          ref={formRef}
          onSubmitSuccess={onSubmitSuccess}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
          onStartOverClick={() => setShowStartOverDialog(true)}
        />
      </div>

      <StartOverDialog
        open={showStartOverDialog}
        onOpenChange={setShowStartOverDialog}
        onConfirm={handleStartOver}
      />
    </>
  )
}

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui'

type StartOverDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const StartOverDialog = ({ open, onOpenChange, onConfirm }: StartOverDialogProps) => {
  const closeDialog = () => onOpenChange(false)

  const handleConfirm = () => {
    onConfirm()
    closeDialog()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Start over?</DialogTitle>
          <DialogDescription>
            This will erase everything you've entered so far.
            <br />
            Are you sure you want to reset and start from scratch?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" onClick={closeDialog} className="w-[218px] h-[45px]">
            Go back
          </Button>
          <Button variant="primary" onClick={handleConfirm} className="w-[218px] h-[45px]">
            Yes, start over
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

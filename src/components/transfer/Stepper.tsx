const STEP_IDS = ['asset', 'from', 'to', 'amount', 'memo'] as const

type StepperProps = {
  activeStep?: number
  hoveredStep?: number
}

export const Stepper = ({ activeStep = -1, hoveredStep = -1 }: StepperProps) => (
  <div className="flex flex-col items-start gap-[9px]">
    {STEP_IDS.map((stepId, index) => {
      const isFocused = index === activeStep
      // Only show hover state if no field is focused
      const isHovered = activeStep === -1 && index === hoveredStep

      return (
        <div
          key={stepId}
          className={`w-[5px] rounded-full transition-all duration-200 ${
            isFocused
              ? 'h-[40px] bg-blue-highlight-dark-1'
              : isHovered
                ? 'h-[40px] bg-blue-5-transparency-30'
                : 'h-[5px] bg-blue-5-transparency-30'
          }`}
        />
      )
    })}
  </div>
)

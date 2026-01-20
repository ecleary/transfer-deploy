import { Button } from '@/components/ui'

type SuccessScreenProps = {
  onNewRequest: () => void
  onViewTransaction: () => void
}

export const SuccessScreen = ({ onNewRequest, onViewTransaction }: SuccessScreenProps) => (
  <div className="flex flex-col items-center justify-center">
    {/* Decorative circles – animation is a stretch goal */}
    <div className="relative w-[177px] h-[119px] mb-[35px]">
      {/* Blurred ellipse on the left */}
      <div
        className="absolute w-[130px] h-[72px] rounded-full bg-blue-highlight-2"
        style={{ top: '23px', left: '-22px', filter: 'blur(43px)' }}
      />
      {/* Left circle - dashed, 40% opacity */}
      <div
        className="absolute w-[93px] h-[93px] rounded-full border border-blue-4 opacity-40"
        style={{ top: '13px', left: '26px', borderStyle: 'dashed' }}
      />
      {/* Middle circle - dashed (finer), 70% opacity */}
      <div
        className="absolute w-[93px] h-[93px] rounded-full border border-blue-4 opacity-70"
        style={{ top: '13px', left: '55px', borderStyle: 'dashed' }}
      />
      {/* Right circle - solid, 100% opacity */}
      <div
        className="absolute w-[93px] h-[93px] rounded-full border border-blue-4"
        style={{ top: '13px', left: '84px' }}
      />
    </div>

    {/* Title */}
    <h1 className="text-[40px] font-semibold leading-[120%] text-blue-1 text-center mb-[20px]">
      Transaction
      <br />
      Successfully Created!
    </h1>

    {/* Description */}
    <p className="text-[16px] font-medium leading-[120%] text-gray-1 text-center mb-[25px]">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
      <br />
      Pellentesque et pharetra lectus, ut rhoncus velit.
    </p>

    {/* Action buttons */}
    <div className="flex gap-[15px]">
      <Button variant="secondary" onClick={onViewTransaction} className="w-[218px] h-[45px]">
        View Transaction
      </Button>
      <Button variant="primary" onClick={onNewRequest} className="w-[218px] h-[45px]">
        New Request
      </Button>
    </div>
  </div>
)

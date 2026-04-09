'use client';

interface BirthdayBannerProps {
  heading: string;
  message: string;
  onClose: () => void;
}

export default function BirthdayBanner({ heading, message, onClose }: BirthdayBannerProps) {
  return (
    <div className="mb-4 flex items-center gap-4 rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4">
      <div className="text-3xl">&#127874;</div>
      <div className="flex-1">
        <h2 className="text-base font-bold text-[#92400E]">{heading}</h2>
        <p className="text-xs text-[#B45309] leading-relaxed">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="ml-auto rounded-md border border-[#F59E0B] bg-white px-3 py-1 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
      >
        ✕ Dismiss
      </button>
    </div>
  );
}

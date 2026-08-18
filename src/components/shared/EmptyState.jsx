import React from 'react';
import { Archive, PresentationChart, FileDoc, ListPlus } from '@phosphor-icons/react';

const icons = {
  archive: Archive,
  presentation: PresentationChart,
  document: FileDoc,
  list: ListPlus,
};

const EmptyState = ({ title, description, actionText, onAction, iconType = 'archive' }) => {
  const Icon = icons[iconType] || Archive;

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-white/5 bg-white/[0.02] rounded-3xl animate-in fade-in zoom-in-95 duration-500">
      <div className="w-16 h-16 mb-6 rounded-full bg-[#2C2C2E]/50 flex items-center justify-center border border-white/10 shadow-lg">
        <Icon className="w-8 h-8 text-white/50" weight="duotone" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-white/50 max-w-sm mx-auto mb-8 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-white text-black hover:bg-gray-200 font-bold text-sm tracking-wide rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;

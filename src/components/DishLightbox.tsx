import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ProjectItem } from '../data/portfolio';

interface DishLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const DishLightbox: React.FC<DishLightboxProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-4xl overflow-hidden border border-white/15 bg-[#1C1C20] text-[#F5F5F7] shadow-2xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title} details`}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-white/15 bg-[#161618]/90 text-[#F5F5F7] transition-colors hover:bg-[#4A9EFF] hover:text-[#111110] focus-visible:outline-2 focus-visible:outline-[#4A9EFF] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center justify-center bg-[#111113] md:col-span-7">
          <img
            src={project.image}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="max-h-[75vh] w-full object-contain"
          />
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#4A9EFF] uppercase">
              {project.categoryLabel}
            </p>
            <h2
              id="project-lightbox-title"
              className="mt-2 font-serif text-3xl leading-tight font-semibold text-[#F5F5F7]"
            >
              {project.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">{project.summary}</p>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center bg-[#4A9EFF] px-6 text-xs font-semibold text-[#111110] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A9EFF] cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

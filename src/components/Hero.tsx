import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="relative pt-12 pb-10 border-b border-[#1f1f23] overflow-hidden">
      {/* Background athletic geometry */}
      <div className="absolute right-0 top-0 w-96 h-96 bg-zinc-800/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5">
          {/* Top category label */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-white inline-block" />
            <span className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
              GPS ART & RUNNING ARCHIVE INDONESIA
            </span>
          </div>

          {/* Primary Editorial Headline */}
          <div className="flex flex-col">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter uppercase text-white leading-[0.95]">
              DISCOVER & SHARE.
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter uppercase text-zinc-600 leading-[0.95]">
              UNIQUE GPX ROUTES.
            </h1>
          </div>

          {/* Narrative text */}
          <p className="max-w-2xl text-sm sm:text-base text-zinc-400 leading-relaxed font-normal">
            Discover unique routes, share your GPX creations, and drop your Instagram or TikTok to connect with fellow runners.
          </p>
        </div>
      </div>
    </section>
  );
};

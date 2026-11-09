import React from 'react';
import { Lock, ShieldAlert, ArrowUp } from 'lucide-react';
import { SocialIcon } from './SocialIcon';

interface FooterProps {
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onLogoutAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  isAdmin,
  onOpenAdmin,
  onLogoutAdmin,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[#1f1f23] bg-[#050505] text-zinc-500 font-mono text-xs">
      {/* Top Tier: Brand identity & Contact section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Brand identity & mission */}
        <div className="flex flex-col gap-2 max-w-md">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon.jpg"
              alt="GPXSHARE Icon"
              className="h-7 w-auto object-contain select-none"
            />
            <span className="font-black text-white text-base tracking-wider uppercase">
              GPX<span className="text-zinc-400">SHARE</span>
            </span>
          </div>
          <p className="text-[11px] font-sans text-zinc-400 leading-relaxed">
            Open GPS Art & curated running route repository across 38 Indonesian provinces. 100% free community platform for runners.
          </p>
        </div>

        {/* Contact Me / Social Links */}
        <div className="flex flex-col gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
            <span className="w-1.5 h-1.5 bg-white inline-block" />
            <span>CONTACT ME</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.instagram.com/faadnrr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e0e12] border border-[#27272a] hover:border-zinc-500 text-zinc-300 hover:text-white transition-all text-xs group"
            >
              <SocialIcon platform="instagram" className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
              <span>@faadnrr</span>
            </a>

            <a
              href="https://www.tiktok.com/@user2005072024434"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e0e12] border border-[#27272a] hover:border-zinc-500 text-zinc-300 hover:text-white transition-all text-xs group"
            >
              <SocialIcon platform="tiktok" className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
              <span>@jovvannoo</span>
            </a>

            <a
              href="https://www.strava.com/athletes/124050787"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e0e12] border border-[#27272a] hover:border-zinc-500 text-zinc-300 hover:text-white transition-all text-xs group"
            >
              <SocialIcon platform="strava" className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
              <span>@Jovano</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Micro-Bar: Official Copyright & Controls */}
      <div className="border-t border-[#19191d] py-5 bg-[#040406]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          {/* Copyright */}
          <div className="text-zinc-500 text-center sm:text-left">
            <span>© {new Date().getFullYear()} </span>
            <span className="text-zinc-300 font-bold">GPXSHARE</span>
            <span> by </span>
            <span className="text-white font-bold">Jovan</span>
            <span>. All rights reserved.</span>
          </div>

          {/* Right Status & Actions */}
          <div className="flex items-center gap-4 text-xs">
            {/* Live Status indicator */}
            <div className="flex items-center gap-1.5 text-zinc-400 text-[10px] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>ARCHIVE ACTIVE</span>
            </div>

            <span className="text-zinc-800">•</span>

            {/* Back to top button */}
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors text-[10px] uppercase tracking-wider"
              title="Scroll to top"
            >
              <span>TOP</span>
              <ArrowUp className="w-3 h-3" />
            </button>

            <span className="text-zinc-800">•</span>

            {/* Admin Toggle */}
            {isAdmin ? (
              <button
                onClick={onLogoutAdmin}
                className="flex items-center gap-1 px-2 py-0.5 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors uppercase font-mono tracking-wider text-[10px]"
              >
                <ShieldAlert className="w-3 h-3 text-white" />
                <span>ADMIN (LOGOUT)</span>
              </button>
            ) : (
              <button
                onClick={onOpenAdmin}
                className="text-zinc-800 hover:text-zinc-500 transition-colors p-0.5"
                title="Admin Access"
              >
                <Lock className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

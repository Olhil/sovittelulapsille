import React from 'react';
import { TOTAL_STICKERS } from '../game/data';
import {
  DownloadIcon,
  HomeIcon,
  InfoIcon,
  SearchIcon,
  TrophyIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons';

interface HeaderBarProps {
  stickerCount: number;
  muted: boolean;
  canInstall: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  isHouseActive?: boolean;
  onGoHome: () => void;
  onOpenHouse: () => void;
  onOpenAlbum: () => void;
  onToggleMute: () => void;
  onInstallClick: () => void;
  onOpenLegal: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  stickerCount,
  muted,
  canInstall,
  isIOS,
  isInstalled,
  isHouseActive = false,
  onGoHome,
  onOpenHouse,
  onOpenAlbum,
  onToggleMute,
  onInstallClick,
  onOpenLegal,
}) => {
  const showInstall = !isInstalled && (canInstall || isIOS);

  return (
    <header className="w-full max-w-5xl rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 sm:px-5 py-2.5 shadow-[var(--shadow-card)] no-select">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Tunnetutka etusivulle"
          className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-2 py-1 text-left font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)] whitespace-nowrap shrink-0"
        >
          <SearchIcon className="h-5 w-5 shrink-0" />
          <span>Tunnetutka</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {showInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              aria-label="Asenna sovellus"
              className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-3 py-2 text-sm font-bold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap shrink-0"
            >
              <DownloadIcon className="h-4 w-4 shrink-0" />
              <span className="hidden lg:inline">Asenna</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHouse}
            aria-label="Tunteiden talo"
            aria-current={isHouseActive ? 'page' : undefined}
            className={`tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 px-2.5 sm:px-3.5 py-2 text-sm sm:text-base font-bold whitespace-nowrap shrink-0 ${
              isHouseActive
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <HomeIcon className="h-4 w-4 shrink-0 text-[var(--accent-warning)]" />
            <span className="hidden md:inline">Tunteiden talo</span>
          </button>

          <button
            type="button"
            onClick={onOpenAlbum}
            aria-label={`Tarra-albumi: ${stickerCount} / ${TOTAL_STICKERS}`}
            className="tactile-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-2.5 sm:px-3 py-2 text-sm sm:text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
          >
            <TrophyIcon className="h-4 w-4 shrink-0 text-[var(--accent-warning)]" />
            <span className="tabular-nums">
              {stickerCount}/{TOTAL_STICKERS}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ota äänet käyttöön' : 'Mykistä äänet'}
            aria-pressed={muted}
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95"
          >
            {muted ? (
              <VolumeOffIcon className="h-5 w-5" />
            ) : (
              <VolumeOnIcon className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLegal}
            aria-label="Tietoa pelistä ja tietosuojaseloste"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95"
          >
            <InfoIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

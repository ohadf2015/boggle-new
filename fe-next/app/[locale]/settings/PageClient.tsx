'use client';

import PermanentEgg from '@/components/holidays/eggs/PermanentEgg';
import HolidayHideSpot from '@/components/holidays/hunt/HolidayHideSpot';
import React from 'react';
import { m } from 'framer-motion';
import { ArrowLeft, Volume2, VolumeX, Music, Bell, Eye, Sparkles, Zap, Languages, Monitor, MessageSquare, ChevronRight, Coffee } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AutoHideHeader from '@/components/AutoHideHeader';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { useTheme } from '@/utils/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useMusic } from '@/contexts/MusicContext';
import { StylePicker } from '@/components/playerStyle/StylePicker';
import { usePlayerStyle } from '@/contexts/PlayerStyleContext';
import Image from 'next/image';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import DeleteAccountSection from '@/components/settings/DeleteAccountSection';
import { RemoveAdsProbe } from '@/components/ads/RemoveAdsProbe';
import { NotificationCategoryPreferences } from '@/components/notifications/NotificationCategoryPreferences';
import { OfflineDownloadManager } from '@/components/offline/OfflineDownloadManager';
import { PlayGamesCard } from '@/components/settings/PlayGamesCard';
import { StudentTeacherSwitch } from '@/components/settings/StudentTeacherSwitch';
import { TeacherPlanLink } from '@/components/settings/TeacherPlanLink';

// Language options
const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'he', name: 'עברית', flag: '🇮🇱' },
  { code: 'sv', name: 'Svenska', flag: '🇸🇪' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
];

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  children: React.ReactNode;
}

function SettingRow({ icon, label, description, children }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between p-4 rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-neo flex items-center justify-center border-2 border-neo-black bg-neo-navy-elevated">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-neo-white">
            {label}
          </p>
          {description && (
            <p className="text-xs truncate text-muted-foreground/80">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 ms-3">
        {children}
      </div>
    </div>
  );
}

interface ToggleButtonProps {
  isOn: boolean;
  onToggle: () => void;
  label: string;
  onLabel?: string;
  offLabel?: string;
}

function ToggleButton({ isOn, onToggle, label, onLabel = 'On', offLabel = 'Off' }: ToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={isOn}
      aria-label={`${label}: ${isOn ? onLabel : offLabel}`}
      className={cn(
        'relative w-16 h-11 min-h-[44px] rounded-full border-3 border-neo-black transition-colors',
        isOn ? 'bg-neo-lime' : 'bg-neo-navy-elevated'
      )}
    >
      <div
        className={cn(
          "absolute top-1 inset-s-1 w-8 h-8 bg-neo-white rounded-full border-2 border-neo-black shadow-hard-sm transition-transform duration-200",
          isOn ? "translate-x-[24px] rtl:-translate-x-[24px]" : "translate-x-0"
        )}
      />
    </button>
  );
}

interface VolumeSliderProps {
  value: number;
  onChange: (value: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  label: string;
  muteLabel?: string;
  unmuteLabel?: string;
}

function VolumeSlider({ value, onChange, isMuted, onToggleMute, label, muteLabel = 'Mute', unmuteLabel = 'Unmute' }: VolumeSliderProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? `${unmuteLabel} ${label}` : `${muteLabel} ${label}`}
        aria-pressed={isMuted}
        className={cn(
          'w-10 h-10 min-w-[44px] min-h-[44px] rounded-neo flex items-center justify-center border-2 border-neo-black transition-colors',
          isMuted ? 'bg-neo-red text-neo-white' : 'bg-neo-navy-elevated text-muted-foreground'
        )}
      >
        {isMuted ? <VolumeX className="w-5 h-5" aria-hidden="true" /> : <Volume2 className="w-5 h-5" aria-hidden="true" />}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.1"
        value={isMuted ? 0 : value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        disabled={isMuted}
        aria-label={`${label} volume`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((isMuted ? 0 : value) * 100)}
        className={cn(
          'w-full sm:w-24 h-2 rounded-full appearance-none cursor-pointer',
          isMuted ? 'opacity-50' : '',
          'bg-neo-navy-elevated',
          '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neo-lime [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-neo-black [&::-webkit-slider-thumb]:cursor-pointer'
        )}
      />
    </div>
  );
}

export default function SettingsPageClient(): React.JSX.Element {
  const { theme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const { enabled: playerStyleEnabled } = usePlayerStyle();
  const { volume: musicVolume, setVolume: setMusicVolume, isMuted: musicMuted, toggleMute: toggleMusicMute } = useMusic();
  const { sfxVolume, setSfxVolume, sfxMuted, toggleSfxMute } = useSoundEffects();
  const { settings, toggleFireRoundLights, toggleEarthquakeEffects, cycleReduceMotion, toggleCosyMode } = useAccessibility();
  const { isAdmin } = useAuth();
  const router = useRouter();
  const isDarkMode = theme === 'dark';

  // Get reduce motion display text
  const getReduceMotionLabel = () => {
    if (settings.reduceMotion === 'system') return t('settings.system');
    if (settings.reduceMotion === true) return t('settings.on');
    return t('settings.off');
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-neo-navy">
      <HolidayHideSpot slot="settings" />
      <AutoHideHeader />

      <div className={cn(
        // w-full + min-w-0: this wrapper is a flex item of the flex-col page root.
        // Without them it keeps min-width:auto and inflates to its content's
        // min-content (~486px), overflowing narrow phones; in RTL the overflow
        // spills left and pushes every row's control off-screen (clipped, see
        // settings-row-control-clipping). The classes let it shrink to the device.
        "w-full min-w-0",
        "max-w-2xl mx-auto px-4 page-content-safe lg:max-w-4xl xl:max-w-5xl",
        // Reduced padding: mobile 12px, desktop 16px (was 24px)
        "py-3 sm:py-4 lg:py-6"
      )}>
        {/* Header */}
        <m.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          // Reduced margin: mobile 12px, sm 16px (was 24px)
          className="flex items-center gap-4 mb-3 sm:mb-4"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/${language}`)}
            className="rounded-neo border-3 border-neo-black shadow-hard bg-neo-navy-light text-neo-white hover:bg-neo-navy-elevated hover:text-neo-white"
          >
            <DirectionalIcon icon={ArrowLeft} className="w-4 h-4 me-1" />
            {t('common.back')}
          </Button>
          <h1 className="text-2xl font-black uppercase lg:text-3xl text-neo-white font-neo-display">
            {t('settings.title')}
          </h1>
          <Image
            src="/mascot/shopkeeper.webp"
            alt=""
            width={48}
            height={48}
            className="ms-auto drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]"
            unoptimized
            aria-hidden="true"
          />
        </m.div>

        {/* Settings Sections */}
        {/* Mobile: single column stack. xl: 2-column grid (Appearance+Audio left, Accessibility+Support right) */}
        <div className="xl:grid xl:grid-cols-2 xl:gap-6 space-y-3 sm:space-y-4 xl:space-y-0">
          {/* Left column on xl: Appearance + Audio */}
          <div className="space-y-3 sm:space-y-4">
          {/* Appearance */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-sm font-black uppercase mb-3 flex items-center gap-2 text-muted-foreground/80">
              <Eye className="w-4 h-4" />
              {t('settings.appearance')}
            </h2>
            <div className="space-y-3">
              <SettingRow
                icon={<Languages className="w-5 h-5 text-neo-cyan" />}
                label={t('settings.language')}
              >
                <Select
                  value={language}
                  onValueChange={(v) => setLanguage(v as 'en' | 'he' | 'sv' | 'ja' | 'es')}
                >
                  <SelectTrigger className="w-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingRow>
            </div>
          </m.section>

          {/* Audio */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-sm font-black uppercase mb-3 flex items-center gap-2 text-muted-foreground/80">
              <Volume2 className="w-4 h-4" />
              {t('settings.audio')}
            </h2>
            <div className="space-y-3">
              <SettingRow
                icon={<Music className="w-5 h-5 text-neo-pink" />}
                label={t('settings.music')}
              >
                <VolumeSlider
                  value={musicVolume}
                  onChange={setMusicVolume}
                  isMuted={musicMuted}
                  onToggleMute={toggleMusicMute}
                  label={t('settings.music')}
                  muteLabel={t('settings.mute')}
                  unmuteLabel={t('settings.unmute')}
                />
              </SettingRow>

              <SettingRow
                icon={<Bell className="w-5 h-5 text-neo-lime" />}
                label={t('settings.soundEffects')}
              >
                <VolumeSlider
                  value={sfxVolume}
                  onChange={setSfxVolume}
                  isMuted={sfxMuted}
                  onToggleMute={toggleSfxMute}
                  label={t('settings.soundEffects')}
                  muteLabel={t('settings.mute')}
                  unmuteLabel={t('settings.unmute')}
                />
              </SettingRow>
            </div>
          </m.section>

          {/* Player Style — music genre + accent color (admin-only during testing) */}
          {playerStyleEnabled && (
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="text-sm font-black uppercase mb-1 flex items-center gap-2 text-muted-foreground/80">
              <Sparkles className="w-4 h-4" />
              {t('playerStyle.settings.title')}
            </h2>
            <p className="text-xs mb-3 text-muted-foreground/70">
              {t('playerStyle.settings.description')}
            </p>
            <StylePicker layout="inline" confirmLabelKey="playerStyle.picker.apply" />
          </m.section>
          )}
          </div>{/* end left column */}

          {/* Right column on xl: Accessibility + Support */}
          <div className="space-y-3 sm:space-y-4">
          {/* Accessibility */}
          <m.section
            id="accessibility"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-sm font-black uppercase mb-3 flex items-center gap-2 text-muted-foreground/80">
              <Sparkles className="w-4 h-4" />
              {t('settings.accessibility')}
            </h2>
            <div className="space-y-3">
              {/* Cosy / Calm Mode — master preset that ORs every calming
                  setting below on. Set apart with a lime border so it reads as
                  the one-tap "calmer experience" switch.
                  ADMIN-ONLY during soft launch — remove the `isAdmin &&` gate to
                  roll out to everyone. */}
              {isAdmin && (
                <div className="rounded-neo border-3 border-neo-lime">
                  <SettingRow
                    icon={<Coffee className="w-5 h-5 text-neo-lime" />}
                    label={t('settings.cosyMode')}
                    description={t('settings.cosyModeDescription')}
                  >
                    <ToggleButton
                      isOn={settings.cosyMode}
                      onToggle={toggleCosyMode}
                      label={t('settings.cosyMode')}
                      onLabel={t('settings.enabled')}
                      offLabel={t('settings.disabled')}
                    />
                  </SettingRow>
                </div>
              )}

              <SettingRow
                icon={<Monitor className="w-5 h-5 text-neo-cyan" />}
                label={t('settings.reduceMotion')}
                description={t('settings.reduceMotionDescription')}
              >
                <button
                  type="button"
                  onClick={cycleReduceMotion}
                  aria-label={`${t('settings.reduceMotion')}: ${getReduceMotionLabel()}`}
                  className={cn(
                    'px-4 py-2 rounded-neo border-3 border-neo-black font-bold min-w-[80px] text-center',
                    settings.reduceMotion === true
                      ? 'bg-neo-lime text-neo-black'
                      : settings.reduceMotion === 'system'
                        ? 'bg-neo-cyan text-neo-black'
                        : 'bg-neo-navy-elevated text-muted-foreground'
                  )}
                >
                  {getReduceMotionLabel()}
                </button>
              </SettingRow>

              <SettingRow
                icon={<Zap className="w-5 h-5 text-neo-lime" />}
                label={t('settings.fireRoundLights')}
                description={t('settings.fireRoundLightsDescription')}
              >
                <ToggleButton
                  isOn={!settings.disableFireRoundLights}
                  onToggle={toggleFireRoundLights}
                  label={t('settings.fireRoundLights')}
                  onLabel={t('settings.enabled')}
                  offLabel={t('settings.disabled')}
                />
              </SettingRow>

              <SettingRow
                icon={<Sparkles className="w-5 h-5 text-neo-pink" />}
                label={t('settings.earthquakeEffects')}
                description={t('settings.earthquakeEffectsDescription')}
              >
                <ToggleButton
                  isOn={!settings.disableEarthquakeEffects}
                  onToggle={toggleEarthquakeEffects}
                  label={t('settings.earthquakeEffects')}
                  onLabel={t('settings.enabled')}
                  offLabel={t('settings.disabled')}
                />
              </SettingRow>
            </div>
          </m.section>

          {/* Notifications */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <h2 className="text-sm font-black uppercase mb-3 flex items-center gap-2 text-muted-foreground/80">
              <Bell className="w-4 h-4" />
              {t('settings.notifications')}
            </h2>
            <NotificationCategoryPreferences />
          </m.section>

          {/* Support & Feedback */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-sm font-black uppercase mb-3 flex items-center gap-2 text-muted-foreground/80">
              <MessageSquare className="w-4 h-4" />
              {t('settings.support')}
            </h2>
            <Link
              href={`/${language}/contact`}
              className="flex items-center justify-between p-4 rounded-neo border-3 border-neo-black shadow-hard transition-[translate,scale,rotate,transform,background-color] hover:scale-[1.01] bg-neo-navy-light hover:bg-neo-navy-elevated"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-neo flex items-center justify-center border-2 border-neo-black bg-neo-cyan">
                  <MessageSquare className="w-5 h-5 text-neo-black" />
                </div>
                <div>
                  <p className="font-bold text-neo-white">
                    {t('contact.title')}
                  </p>
                  <p className="text-xs text-muted-foreground/80">
                    {t('settings.contactDescription')}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 rtl:rotate-180 text-muted-foreground/80" />
            </Link>
          <RemoveAdsProbe isDarkMode={isDarkMode} />
          </m.section>

          {/* Play Games (Android only — self-hides elsewhere) */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <PlayGamesCard isDarkMode={isDarkMode} />
          </m.section>

          {/* Offline Download */}
          <m.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-neo border-neo p-4 bg-neo-navy-light border-neo-black"
          >
            <OfflineDownloadManager />
          </m.section>
          </div>{/* end right column */}
        </div>{/* end grid */}

        <StudentTeacherSwitch isDarkMode={isDarkMode} />
        <TeacherPlanLink isDarkMode={isDarkMode} />

        {/* Delete Account */}
        <DeleteAccountSection isDarkMode={isDarkMode} />

        {/* Footer */}
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 pt-2 border-t text-center border-neo-navy-elevated"
        >
          <p className="text-xs text-muted-foreground/70">
            {t('settings.savedAutomatically')}
          </p>
          <PermanentEgg kind="snowman" className="mt-2" />
        </m.div>
      </div>
    </div>
  );
}

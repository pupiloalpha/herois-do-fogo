import React, { useEffect } from 'react';
import { FloorData } from '../game/types';
import { ForestSectorData, WindDirection } from '../game/forest/forestTypes';
import { FloodSectorData } from '../game/flood/floodTypes';
import {
  Users,
  Flame,
  AlertTriangle,
  Zap,
  Play,
  Clock,
  Trees,
  Compass,
  ArrowLeft,
  Droplets,
  Info,
} from 'lucide-react';
import { sounds } from '../audio/SoundManager';

interface FloorBriefingModalProps {
  floor: FloorData;
  forestSector?: ForestSectorData;
  floodSector?: FloodSectorData;
  missionTitle?: string;
  stageTerm?: string;
  totalStages?: number;
  onStartFloor: () => void;
  onBackToHub?: () => void;
}

const WIND_NAMES: Record<WindDirection, string> = {
  N: 'Norte',
  NE: 'Nordeste',
  E: 'Leste',
  SE: 'Sudeste',
  S: 'Sul',
  SW: 'Sudoeste',
  W: 'Oeste',
  NW: 'Noroeste',
};

function formatStageTerm(term: string): string {
  const clean = term.trim().toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function cleanStageName(name: string): string {
  return name.replace(/^\d+º\s+Andar\s*-\s*/i, '').trim();
}

function cleanStageSubtitle(subtitle: string): string {
  return subtitle.replace(/^Setor\s+\d+\s*·\s*/i, '').trim();
}

export const FloorBriefingModal: React.FC<FloorBriefingModalProps> = ({
  floor,
  forestSector,
  floodSector,
  missionTitle,
  stageTerm = 'ANDAR',
  totalStages = 10,
  onStartFloor,
  onBackToHub,
}) => {
  const stageNumber = floodSector
    ? floodSector.sectorNumber
    : forestSector
      ? forestSector.sectorNumber
      : floor.floorNumber;
  const stageName = cleanStageName(
    floodSector
      ? floodSector.name
      : forestSector
        ? forestSector.name
        : floor.name
  );
  const stageSubtitle = cleanStageSubtitle(
    floodSector
      ? floodSector.subtitle
      : forestSector
        ? forestSector.subtitle
        : floor.subtitle
  );
  const timeLimitSeconds = floodSector
    ? floodSector.timeLimitSeconds
    : forestSector
      ? forestSector.timeLimitSeconds
      : floor.timeLimitSeconds;

  const floodTotalPeople = floodSector
    ? floodSector.rescueSpots.reduce((sum, spot) => sum + spot.victims, 0)
    : 0;
  const floodTotalPets = floodSector
    ? floodSector.rescueSpots.filter((spot) => spot.hasPet).length
    : 0;
  const floodSinkingCount = floodSector
    ? floodSector.rescueSpots.filter((spot) => spot.kind === 'sinking_car').length
    : 0;

  useEffect(() => {
    sounds.playClick();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartFloor();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartFloor]);

  const formattedTerm = formatStageTerm(stageTerm);

  const accentText = floodSector
    ? 'text-sky-300'
    : forestSector
      ? 'text-emerald-300'
      : 'text-amber-300';

  const primaryButtonClass = floodSector
    ? 'btn-arcade-cyan text-slate-950'
    : forestSector
      ? 'btn-arcade-emerald text-slate-950'
      : 'btn-arcade-orange text-slate-950';

  const topAccentBarClass = floodSector
    ? 'from-sky-400 via-cyan-400 to-blue-500'
    : forestSector
      ? 'from-emerald-400 via-teal-400 to-green-500'
      : 'from-amber-400 via-orange-500 to-red-500';

  const quickCue = floodSector
    ? floodSector.vehiclePolicy === 'mixed'
      ? 'Troque entre Bote e Helicóptero Arcanjo na Base.'
      : floodSinkingCount > 0
        ? 'Priorize os carros afundando e leve todos ao Abrigo.'
        : floodSector.isNightStorm
          ? 'Use o holofote noturno e leve todos ao Abrigo.'
          : floodSector.vehiclePolicy === 'helicopter'
            ? 'Resgate nos telhados com o guincho e leve ao Abrigo.'
            : 'Resgate todos e leve até o Abrigo.'
    : forestSector
      ? forestSector.windShiftAfterSec
        ? 'O vento vira na fase — ajuste seus aceiros!'
        : forestSector.sectorNumber >= 4
          ? 'Apague as chamas e enterre brasas com a Pá.'
          : 'Combine Água, Abafador e Enxada para conter o fogo.'
      : floor.floorNumber === 10
        ? 'Apague o fogo ao redor do helicóptero e evacue todos!'
        : floor.gasValves.length > 0 && floor.electricPanels.length > 0
          ? 'Feche o gás, desligue a energia e salve todos.'
          : floor.gasValves.length > 0
            ? 'Feche as válvulas de gás para conter as chamas.'
            : floor.electricPanels.length > 0
              ? 'Desligue os quadros elétricos e avance até a saída.'
              : 'Apague os focos, salve todos e chegue à saída.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto select-none">
      <div className="animate-modal-enter w-full max-w-md max-h-[92dvh] flex flex-col rounded-2xl border border-white/10 bg-slate-900/95 shadow-2xl text-slate-100 overflow-hidden">
        <div className={`h-1 w-full bg-gradient-to-r shrink-0 ${topAccentBarClass}`} />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <p className={`text-xs font-semibold truncate ${accentText}`}>
              {missionTitle ? `${missionTitle} · ` : ''}
              {formattedTerm} {stageNumber}/{totalStages}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate mt-0.5">
              {stageName}
            </h2>
          </div>

          {onBackToHub && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onBackToHub();
              }}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Hub</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto overscroll-contain flex-1 px-5 py-4 space-y-3.5">
          {/* Compact Theme + Time Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 font-medium truncate">{stageSubtitle}</span>
            <span className="font-mono tabular-nums font-bold text-amber-300 bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 rounded-lg flex items-center gap-1 shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {timeLimitSeconds}s
            </span>
          </div>

          {/* Scannable Visual Objectives Grid */}
          {floodSector ? (
            <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-slate-200">
              <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                <span>👥</span>
                <span className="tabular-nums">
                  <strong>{floodTotalPeople}</strong> {floodTotalPeople === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </div>

              {floodTotalPets > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                  <span>🐾</span>
                  <span className="tabular-nums">
                    <strong>{floodTotalPets}</strong> {floodTotalPets === 1 ? 'animal' : 'animais'}
                  </span>
                </div>
              )}

              {floodSinkingCount > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-400/30 px-3 py-2 text-rose-200">
                  <span>🚗</span>
                  <span className="tabular-nums">
                    <strong>{floodSinkingCount}</strong> afundando
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                <span>{floodSector.vehiclePolicy === 'helicopter' ? '🚁' : '🚤'}</span>
                <span className="truncate font-medium">
                  {floodSector.vehiclePolicy === 'mixed'
                    ? 'Bote + Arcanjo'
                    : floodSector.vehiclePolicy === 'helicopter'
                      ? 'Helicóptero'
                      : 'Bote (cap. 3)'}
                </span>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs text-slate-300">
                <span className="truncate">{floodSector.currentLabel}</span>
                {floodSector.electricPoles.length > 0 && (
                  <span className="flex items-center gap-1 text-cyan-300 shrink-0 tabular-nums">
                    <Zap className="w-3.5 h-3.5" />
                    {floodSector.electricPoles.length} {floodSector.electricPoles.length === 1 ? 'poste' : 'postes'}
                  </span>
                )}
              </div>
            </div>
          ) : forestSector ? (
            <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-slate-200">
              <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                <span className="tabular-nums">
                  <strong>{forestSector.initialFires.length}</strong>{' '}
                  {forestSector.initialFires.length === 1 ? 'foco' : 'focos'}
                </span>
              </div>

              {forestSector.wildlife.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                  <span>🦊</span>
                  <span className="tabular-nums">
                    <strong>{forestSector.wildlife.length}</strong>{' '}
                    {forestSector.wildlife.length === 1 ? 'animal' : 'animais'}
                  </span>
                </div>
              )}

              {forestSector.hikers.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                  <span>🥾</span>
                  <span className="tabular-nums">
                    <strong>{forestSector.hikers.length}</strong>{' '}
                    {forestSector.hikers.length === 1 ? 'trilheiro' : 'trilheiros'}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                <Compass className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate">
                  Vento {WIND_NAMES[forestSector.windDirection]}
                  {forestSector.shiftedWindDirection
                    ? ` → ${WIND_NAMES[forestSector.shiftedWindDirection]}`
                    : ''}
                </span>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs text-emerald-200">
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Trees className="w-4 h-4 text-emerald-400 shrink-0" />
                  Preservar <strong>{100 - forestSector.maxBurnPercent}%+</strong> da mata
                </span>
                {forestSector.streams.length > 0 && (
                  <span className="flex items-center gap-1 text-sky-300 shrink-0 tabular-nums">
                    <Droplets className="w-3.5 h-3.5" />
                    {forestSector.streams.length} {forestSector.streams.length === 1 ? 'riacho' : 'riachos'}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-slate-200">
              {floor.civilians.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                  <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="tabular-nums">
                    <strong>{floor.civilians.length}</strong>{' '}
                    {floor.civilians.length === 1 ? 'pessoa' : 'pessoas'}
                  </span>
                </div>
              )}

              {floor.pets.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                  <span>🐾</span>
                  <span className="tabular-nums">
                    <strong>{floor.pets.length}</strong>{' '}
                    {floor.pets.length === 1 ? 'animal' : 'animais'}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2">
                <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                <span className="tabular-nums">
                  <strong>{floor.fires.length}</strong>{' '}
                  {floor.fires.length === 1 ? 'foco' : 'focos'}
                </span>
              </div>

              {floor.gasValves.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-purple-500/10 border border-purple-400/25 px-3 py-2 text-purple-200">
                  <AlertTriangle className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="tabular-nums">
                    <strong>{floor.gasValves.length}</strong>{' '}
                    {floor.gasValves.length === 1 ? 'gás' : 'válv. gás'}
                  </span>
                </div>
              )}

              {floor.electricPanels.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-cyan-500/10 border border-cyan-400/25 px-3 py-2 text-cyan-200">
                  <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="tabular-nums">
                    <strong>{floor.electricPanels.length}</strong>{' '}
                    {floor.electricPanels.length === 1 ? 'quadro' : 'quadros'}
                  </span>
                </div>
              )}

              {floor.refillStations.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-sky-200">
                  <Droplets className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="tabular-nums">
                    <strong>{floor.refillStations.length}</strong>{' '}
                    {floor.refillStations.length === 1 ? 'hidrante' : 'hidrantes'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Single Short Action Cue */}
          <p className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
            <Info className={`w-4 h-4 shrink-0 ${accentText}`} />
            <span>{quickCue}</span>
          </p>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-white/10 bg-slate-950/40 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onStartFloor();
            }}
            className={`w-full min-h-[48px] py-3 px-4 rounded-xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer ${primaryButtonClass}`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Iniciar {formattedTerm} {stageNumber}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

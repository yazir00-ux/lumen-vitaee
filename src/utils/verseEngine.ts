import {BibleVerse, RVR1960_VERSES} from '../data/versesRvr1960';

export interface VerseEngineState {
  currentVerseId: number;
  shownIds: number[];
  cycleCount: number;
  lastUpdatedAt: number;
  lockScreenEnabled: boolean;
  notificationPermissionGranted: boolean;
  batteryOptimizationIgnored: boolean;
}

const STORAGE_KEY = 'versiculo_por_hora_state_v1';
const ONE_HOUR_MS = 60 * 60 * 1000;

function pickRandomUnseenVerse(shownIds: number[]): {
  verse: BibleVerse;
  nextShownIds: number[];
  didResetCycle: boolean;
} {
  const shownSet = new Set(shownIds);
  let unseen = RVR1960_VERSES.filter((v) => !shownSet.has(v.id));
  let didResetCycle = false;
  let baseShown = [...shownIds];

  // Si ya se mostró el 100% de la lista disponible, reiniciamos el historial automáticamente.
  if (unseen.length === 0) {
    didResetCycle = true;
    baseShown = [];
    unseen = [...RVR1960_VERSES];
  }

  const randomIndex = Math.floor(Math.random() * unseen.length);
  const chosen = unseen[randomIndex];

  return {
    verse: chosen,
    nextShownIds: [...baseShown, chosen.id],
    didResetCycle,
  };
}

export function loadInitialEngineState(): VerseEngineState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VerseEngineState>;
      if (
        typeof parsed.currentVerseId === 'number' &&
        Array.isArray(parsed.shownIds) &&
        typeof parsed.lastUpdatedAt === 'number'
      ) {
        const now = Date.now();
        // Si ha pasado más de 1 hora desde la última actualización, rotamos automáticamente al abrir
        if (now - parsed.lastUpdatedAt >= ONE_HOUR_MS) {
          const {verse, nextShownIds, didResetCycle} = pickRandomUnseenVerse(
            parsed.shownIds,
          );
          const rotated: VerseEngineState = {
            currentVerseId: verse.id,
            shownIds: nextShownIds,
            cycleCount: (parsed.cycleCount ?? 1) + (didResetCycle ? 1 : 0),
            lastUpdatedAt: now,
            lockScreenEnabled: parsed.lockScreenEnabled ?? true,
            notificationPermissionGranted:
              parsed.notificationPermissionGranted ?? false,
            batteryOptimizationIgnored:
              parsed.batteryOptimizationIgnored ?? false,
          };
          saveEngineState(rotated);
          return rotated;
        }

        return {
          currentVerseId: parsed.currentVerseId,
          shownIds: parsed.shownIds,
          cycleCount: parsed.cycleCount ?? 1,
          lastUpdatedAt: parsed.lastUpdatedAt,
          lockScreenEnabled: parsed.lockScreenEnabled ?? true,
          notificationPermissionGranted:
            parsed.notificationPermissionGranted ?? false,
          batteryOptimizationIgnored:
            parsed.batteryOptimizationIgnored ?? false,
        };
      }
    }
  } catch {
    // Fallback limpio si localStorage no está disponible
  }

  // Arranque inicial con Juan 3:16 (id 49) o aleatorio, registrado en historial
  const initialVerse =
    RVR1960_VERSES.find((v) => v.id === 49) ?? RVR1960_VERSES[0];
  const initial: VerseEngineState = {
    currentVerseId: initialVerse.id,
    shownIds: [initialVerse.id],
    cycleCount: 1,
    lastUpdatedAt: Date.now(),
    lockScreenEnabled: true,
    notificationPermissionGranted:
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted',
    batteryOptimizationIgnored: true,
  };
  saveEngineState(initial);
  return initial;
}

export function saveEngineState(state: VerseEngineState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota en modo privado
  }
}

export function advanceToNextHourlyVerse(
  current: VerseEngineState,
): {state: VerseEngineState; didResetCycle: boolean} {
  const {verse, nextShownIds, didResetCycle} = pickRandomUnseenVerse(
    current.shownIds,
  );
  const nextState: VerseEngineState = {
    ...current,
    currentVerseId: verse.id,
    shownIds: nextShownIds,
    cycleCount: current.cycleCount + (didResetCycle ? 1 : 0),
    lastUpdatedAt: Date.now(),
  };
  saveEngineState(nextState);
  return {state: nextState, didResetCycle};
}

export function resetVerseHistory(current: VerseEngineState): VerseEngineState {
  const {verse, nextShownIds} = pickRandomUnseenVerse([]);
  const nextState: VerseEngineState = {
    ...current,
    currentVerseId: verse.id,
    shownIds: nextShownIds,
    cycleCount: 1,
    lastUpdatedAt: Date.now(),
  };
  saveEngineState(nextState);
  return nextState;
}

export function getVerseById(id: number): BibleVerse {
  return RVR1960_VERSES.find((v) => v.id === id) ?? RVR1960_VERSES[0];
}

import {useEffect, useState} from 'react';
import {
  BatteryCharging,
  Bell,
  BellOff,
  Clock,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {BibleVerse} from '../data/versesRvr1960';

interface LockScreenSimulatorProps {
  verse: BibleVerse;
  isEnabled: boolean;
  lastUpdatedAt: number;
  notificationPermissionGranted: boolean;
  batteryOptimizationIgnored: boolean;
  onSimulateNextHour: () => void;
  onRequestNotificationPermission: () => void;
  onToggleBatteryExclusion: () => void;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

function formatCountdown(msRemaining: number): string {
  const clamped = Math.max(0, msRemaining);
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function LockScreenSimulator({
  verse,
  isEnabled,
  lastUpdatedAt,
  notificationPermissionGranted,
  batteryOptimizationIgnored,
  onSimulateNextHour,
  onRequestNotificationPermission,
  onToggleBatteryExclusion,
}: LockScreenSimulatorProps) {
  const [now, setNow] = useState(() => Date.now());
  const [swipeFeedback, setSwipeFeedback] = useState(false);
  const [nudgeX, setNudgeX] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const elapsed = now - lastUpdatedAt;
  const remaining = Math.max(0, ONE_HOUR_MS - elapsed);

  const currentDate = new Date(now);
  const timeString = currentDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dateString = currentDate.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const handleTestSwipe = () => {
    if (!isEnabled) return;
    setNudgeX(true);
    setSwipeFeedback(true);
    window.setTimeout(() => setNudgeX(false), 260);
    window.setTimeout(() => setSwipeFeedback(false), 3200);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#141413] dark:text-[#F2F2EE]">
            Vista previa en pantalla de bloqueo
          </h2>
          <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] mt-0.5">
            Notificación persistente (ID 1001 · <span className="font-mono-code">setOngoing(true)</span>)
          </p>
        </div>
        <button
          type="button"
          onClick={onSimulateNextHour}
          className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] text-[#141413] dark:text-[#F2F2EE] hover:bg-[#F1F0EC] dark:hover:bg-[#1F222A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Simular +1 hora
        </button>
      </div>

      {/* Contenedor realista de pantalla de bloqueo Android */}
      <div className="rounded-3xl border border-[#E2E1DC] dark:border-[#272A30] bg-[#14171C] text-[#F4F4F0] p-6 sm:p-7 shadow-sm flex flex-col justify-between min-h-[430px]">
        {/* Barra de estado superior Android */}
        <div className="flex items-center justify-between text-[11px] font-mono-code text-white/70">
          <div className="flex items-center gap-2">
            <span>{timeString}</span>
            {isEnabled && <Bell className="w-3 h-3 text-[#9BB7D4]" aria-hidden="true" />}
          </div>
          <div className="flex items-center gap-1.5">
            <span>5G</span>
            <span aria-hidden="true">·</span>
            <span>92%</span>
          </div>
        </div>

        {/* Reloj central de pantalla de bloqueo */}
        <div className="my-6 text-center">
          <div className="text-5xl font-light tracking-tight font-mono-code text-white">
            {timeString}
          </div>
          <div className="text-xs text-white/65 capitalize mt-1.5">{dateString}</div>
        </div>

        {/* Tarjeta de notificación fija */}
        {isEnabled ? (
          <div
            className={`rounded-2xl bg-[#22262E] border border-white/10 p-4 transition-transform duration-200 ease-out ${
              nudgeX ? 'translate-x-5' : 'translate-x-0'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-white/65 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/assets/aistudio/app_icon_foreground_asset_0e94eef5.png"
                  alt="Lumen Vitae"
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 rounded object-cover shrink-0"
                />
                <span className="truncate font-medium text-white/90">
                  Lumen Vitae
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap inline-flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5 text-[#9BB7D4]" aria-hidden="true" />
                  Fija
                </span>
              </div>
              <span className="font-mono-code text-white/55 whitespace-nowrap">
                {verse.translation}
              </span>
            </div>

            <div className="text-xs font-semibold text-[#9BB7D4] mb-1">
              {verse.reference} · {verse.category}
            </div>
            <p className="text-xs leading-relaxed text-white/90">
              “{verse.text}”
            </p>

            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono-code text-white/55">
                Próximo cambio: {formatCountdown(remaining)}
              </span>
              <button
                type="button"
                onClick={handleTestSwipe}
                className="text-[11px] font-medium text-[#9BB7D4] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Probar deslizar
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-5 text-center">
            <BellOff className="w-5 h-5 text-white/45 mx-auto mb-2" aria-hidden="true" />
            <p className="text-xs text-white/70">
              Notificación en pantalla de bloqueo desactivada.
            </p>
            <p className="text-[11px] text-white/45 mt-1">
              Actívala desde la pantalla principal para fijar el versículo de cada hora.
            </p>
          </div>
        )}

        {swipeFeedback && (
          <p className="mt-3 text-[11px] text-[#9BB7D4] text-center leading-snug">
            Bloqueada: la notificación <span className="font-mono-code">ongoing</span> permanece anclada y se re-publica si el sistema intenta cerrarla.
          </p>
        )}

        {/* Indicador inferior de candado */}
        <div className="mt-6 flex items-center justify-center">
          <div className="w-24 h-1 rounded-full bg-white/25" aria-hidden="true" />
        </div>
      </div>

      {/* Permisos requeridos en Android */}
      <div className="rounded-2xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
            Permisos y ejecución en segundo plano
          </h3>
          <span className="text-xs font-mono-code text-[#6B6A65] dark:text-[#9CA3AF]">
            WorkManager · 1h
          </span>
        </div>

        <div className="divide-y divide-[#ECEBE6] dark:divide-[#23262D]">
          <div className="py-3 first:pt-0 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-[#141413] dark:text-[#F2F2EE]">
                <ShieldCheck className="w-4 h-4 text-[#1E3A5F] dark:text-[#9BB7D4] shrink-0" aria-hidden="true" />
                <span>Permiso de notificaciones</span>
              </div>
              <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] mt-0.5 font-mono-code truncate">
                POST_NOTIFICATIONS (Android 13+)
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestNotificationPermission}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                notificationPermissionGranted
                  ? 'bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-[#9BB7D4]/15 dark:text-[#9BB7D4]'
                  : 'bg-[#1E3A5F] text-white dark:bg-[#9BB7D4] dark:text-[#0D0E10]'
              }`}
            >
              {notificationPermissionGranted ? 'Concedido' : 'Solicitar'}
            </button>
          </div>

          <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-[#141413] dark:text-[#F2F2EE]">
                <BatteryCharging className="w-4 h-4 text-[#1E3A5F] dark:text-[#9BB7D4] shrink-0" aria-hidden="true" />
                <span>Exclusión de optimización de batería</span>
              </div>
              <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] mt-0.5 font-mono-code truncate">
                REQUEST_IGNORE_BATTERY_OPTIMIZATIONS
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleBatteryExclusion}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                batteryOptimizationIgnored
                  ? 'bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-[#9BB7D4]/15 dark:text-[#9BB7D4]'
                  : 'border border-[#E2E1DC] dark:border-[#272A30] text-[#141413] dark:text-[#F2F2EE]'
              }`}
            >
              {batteryOptimizationIgnored ? 'Sin restricción' : 'Excluir'}
            </button>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-[#ECEBE6] dark:border-[#23262D] flex items-center justify-between text-xs text-[#6B6A65] dark:text-[#9CA3AF]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            PeriodicWorkRequest (1 hora)
          </span>
          <span className="font-mono-code">
            {isEnabled ? 'Programado' : 'Pausado'}
          </span>
        </div>
      </div>
    </div>
  );
}

import {useEffect, useMemo, useState} from 'react';
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Moon,
  Share2,
  Sun,
} from 'lucide-react';
import {AndroidCodeExplorer} from './components/AndroidCodeExplorer';
import {LockScreenSimulator} from './components/LockScreenSimulator';
import {VerseCollectionView} from './components/VerseCollectionView';
import {RVR1960_VERSES} from './data/versesRvr1960';
import {
  advanceToNextHourlyVerse,
  getVerseById,
  loadInitialEngineState,
  resetVerseHistory,
  saveEngineState,
  VerseEngineState,
} from './utils/verseEngine';

type ActiveSection = 'principal' | 'coleccion' | 'codigo';

export default function App() {
  const [engine, setEngine] = useState<VerseEngineState>(() =>
    loadInitialEngineState(),
  );
  const [activeSection, setActiveSection] = useState<ActiveSection>('principal');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('versiculo_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });
  const [copiedToast, setCopiedToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('versiculo_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [darkMode]);

  // Temporizador real de 1 hora mientras la pestaña está abierta
  useEffect(() => {
    if (!engine.lockScreenEnabled) return;
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - engine.lastUpdatedAt;
      if (elapsed >= 60 * 60 * 1000) {
        setEngine((prev) => {
          const {state} = advanceToNextHourlyVerse(prev);
          sendBrowserNotificationIfPermitted(state);
          return state;
        });
      }
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [engine.lockScreenEnabled, engine.lastUpdatedAt]);

  const currentVerse = useMemo(
    () => getVerseById(engine.currentVerseId),
    [engine.currentVerseId],
  );

  const readCount = engine.shownIds.length;
  const totalCount = RVR1960_VERSES.length;
  const progressRatio = totalCount > 0 ? Math.min(1, readCount / totalCount) : 0;

  const showFeedback = (message: string) => {
    setCopiedToast(message);
    window.setTimeout(() => setCopiedToast(null), 2600);
  };

  function sendBrowserNotificationIfPermitted(state: VerseEngineState) {
    if (
      typeof Notification === 'undefined' ||
      Notification.permission !== 'granted' ||
      !state.lockScreenEnabled
    ) {
      return;
    }
    const verse = getVerseById(state.currentVerseId);
    try {
      new Notification(`Lumen Vitae · ${verse.reference} (${verse.category})`, {
        body: `${verse.text} — RVR1960`,
        icon: '/assets/aistudio/app_icon_foreground_asset_0e94eef5.png',
        tag: 'versiculo-por-hora-fija',
      });
    } catch {
      // Algunos navegadores en iframe restringen el constructor Notification directo
    }
  }

  const handleToggleLockScreen = () => {
    setEngine((prev) => {
      const next: VerseEngineState = {
        ...prev,
        lockScreenEnabled: !prev.lockScreenEnabled,
      };
      saveEngineState(next);
      if (next.lockScreenEnabled) {
        sendBrowserNotificationIfPermitted(next);
      }
      return next;
    });
  };

  const handleSimulateNextHour = () => {
    setEngine((prev) => {
      const {state, didResetCycle} = advanceToNextHourlyVerse(prev);
      if (state.lockScreenEnabled) {
        sendBrowserNotificationIfPermitted(state);
      }
      showFeedback(
        didResetCycle
          ? 'Se completó el 100% de la lista: historial reiniciado automáticamente.'
          : 'Versículo actualizado para la nueva hora.',
      );
      return state;
    });
  };

  const handleResetHistory = () => {
    setEngine((prev) => {
      const next = resetVerseHistory(prev);
      showFeedback('Historial anti-repetición reiniciado.');
      return next;
    });
  };

  const handleRequestNotificationPermission = async () => {
    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      try {
        const result = await Notification.requestPermission();
        const granted = result === 'granted';
        setEngine((prev) => {
          const next = {...prev, notificationPermissionGranted: granted};
          saveEngineState(next);
          return next;
        });
        showFeedback(
          granted
            ? 'Permiso de notificaciones concedido.'
            : 'Permiso simulado como pendiente en el navegador.',
        );
        return;
      } catch {
        // Fallback para entornos iFrame sin diálogo nativo
      }
    }
    setEngine((prev) => {
      const next = {
        ...prev,
        notificationPermissionGranted: !prev.notificationPermissionGranted,
      };
      saveEngineState(next);
      return next;
    });
  };

  const handleToggleBatteryExclusion = () => {
    setEngine((prev) => {
      const next = {
        ...prev,
        batteryOptimizationIgnored: !prev.batteryOptimizationIgnored,
      };
      saveEngineState(next);
      return next;
    });
  };

  const handleCopyVerse = async () => {
    const formatted = `"${currentVerse.text}" — ${currentVerse.reference} (${currentVerse.translation})`;
    try {
      await navigator.clipboard.writeText(formatted);
      showFeedback('Versículo copiado al portapapeles.');
    } catch {
      showFeedback('Texto listo para copiar.');
    }
  };

  const handleShareVerse = async () => {
    const formatted = `"${currentVerse.text}" — ${currentVerse.reference} (${currentVerse.translation})`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Versículo por Hora · ${currentVerse.reference}`,
          text: formatted,
        });
        return;
      } catch {
        // Usuario canceló o no soportado en iframe
      }
    }
    await handleCopyVerse();
    showFeedback('Texto copiado para compartir.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413] dark:bg-[#0D0E10] dark:text-[#F2F2EE] transition-colors">
      {/* Barra superior: Contrato de 3 zonas */}
      <header className="sticky top-0 z-30 border-b border-[#E2E1DC] dark:border-[#22252C] bg-[#F8F8F6]/90 dark:bg-[#0D0E10]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('principal');
            }}
            className="font-display text-lg font-semibold tracking-tight text-[#141413] dark:text-[#F2F2EE] whitespace-nowrap shrink-0"
          >
            Lumen Vitae
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B6A65] dark:text-[#9CA3AF]"
          >
            <button
              type="button"
              onClick={() => setActiveSection('principal')}
              className={`hover:text-[#141413] dark:hover:text-[#F2F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'principal'
                  ? 'text-[#141413] dark:text-[#F2F2EE] underline underline-offset-8 decoration-2 decoration-[#1E3A5F] dark:decoration-[#9BB7D4]'
                  : ''
              }`}
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('coleccion')}
              className={`hover:text-[#141413] dark:hover:text-[#F2F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'coleccion'
                  ? 'text-[#141413] dark:text-[#F2F2EE] underline underline-offset-8 decoration-2 decoration-[#1E3A5F] dark:decoration-[#9BB7D4]'
                  : ''
              }`}
            >
              Colección
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('codigo')}
              className={`hover:text-[#141413] dark:hover:text-[#F2F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'codigo'
                  ? 'text-[#141413] dark:text-[#F2F2EE] underline underline-offset-8 decoration-2 decoration-[#1E3A5F] dark:decoration-[#9BB7D4]'
                  : ''
              }`}
            >
              Código Android
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('codigo')}
              className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1E3A5F] text-white dark:bg-[#9BB7D4] dark:text-[#0D0E10] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Proyecto APK (.zip)
            </button>
          </div>
        </div>
      </header>

      {/* Navegación móvil compacta */}
      <div className="md:hidden border-b border-[#E2E1DC] dark:border-[#22252C] bg-[#F8F8F6] dark:bg-[#0D0E10] px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {(
          [
            {id: 'principal', label: 'Inicio'},
            {id: 'coleccion', label: 'Colección'},
            {id: 'codigo', label: 'Código Android'},
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id)}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === tab.id
                ? 'bg-[#1E3A5F] text-white dark:bg-[#9BB7D4] dark:text-[#0D0E10]'
                : 'text-[#6B6A65] dark:text-[#9CA3AF]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenido principal */}
      <main id="inicio" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {/* Barra de tema y contexto discreto */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-[#E2E1DC] dark:border-[#22252C]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/app_icon_foreground_asset_0e94eef5.png"
              alt="Ícono de Lumen Vitae"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#E2E1DC] dark:border-[#272A30]"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6A65] dark:text-[#9CA3AF]">
              <span className="font-semibold text-[#141413] dark:text-[#F2F2EE]">
                Lumen Vitae
              </span>
              <span aria-hidden="true">·</span>
              <span>Reina-Valera 1960</span>
              <span aria-hidden="true">·</span>
              <span>Actualización cada 60 min</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-code">Ciclo {engine.cycleCount}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#F1F0EC] dark:hover:bg-[#1F222A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4" aria-hidden="true" />
                Modo claro
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" aria-hidden="true" />
                Modo oscuro
              </>
            )}
          </button>
        </div>

        {activeSection === 'principal' && (
          <div className="space-y-12">
            {/* Diseño principal en 2 columnas equilibradas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Columna izquierda: Versículo actual en grande + controles */}
              <section className="lg:col-span-7 rounded-3xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] p-7 sm:p-10 flex flex-col justify-between gap-8">
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#6B6A65] dark:text-[#9CA3AF]">
                    <div className="flex items-center gap-2">
                      <span>Versículo de esta hora</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1E3A5F] dark:text-[#9BB7D4]">
                        {currentVerse.category}
                      </span>
                    </div>
                    <span className="font-mono-code">
                      #{String(currentVerse.id).padStart(2, '0')}
                    </span>
                  </div>

                  <blockquote className="font-display text-2xl sm:text-4xl leading-[1.32] text-[#141413] dark:text-[#F2F2EE] text-balance">
                    “{currentVerse.text}”
                  </blockquote>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <cite className="not-italic text-lg font-semibold text-[#1E3A5F] dark:text-[#9BB7D4]">
                      {currentVerse.reference} · {currentVerse.translation}
                    </cite>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyVerse}
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E2E1DC] dark:border-[#272A30] bg-[#F8F8F6] dark:bg-[#1E222A] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#ECEBE6] dark:hover:bg-[#262B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        Copiar
                      </button>

                      <button
                        type="button"
                        onClick={handleShareVerse}
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E2E1DC] dark:border-[#272A30] bg-[#F8F8F6] dark:bg-[#1E222A] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#ECEBE6] dark:hover:bg-[#262B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                        Compartir
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pie de la tarjeta: Botón Activar / Desactivar + Progreso */}
                <div className="space-y-5 pt-6 border-t border-[#ECEBE6] dark:border-[#23262D]">
                  <button
                    type="button"
                    onClick={handleToggleLockScreen}
                    className={`w-full min-h-[52px] px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                      engine.lockScreenEnabled
                        ? 'bg-[#1E3A5F] text-white dark:bg-[#9BB7D4] dark:text-[#0D0E10] hover:opacity-95'
                        : 'bg-[#ECEBE6] text-[#141413] dark:bg-[#232730] dark:text-[#F2F2EE] hover:opacity-90'
                    }`}
                  >
                    {engine.lockScreenEnabled ? (
                      <>
                        <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Desactivar notificación en pantalla de bloqueo
                        </span>
                      </>
                    ) : (
                      <>
                        <BellOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Activar notificación en pantalla de bloqueo
                        </span>
                      </>
                    )}
                  </button>

                  {/* Indicador de progreso */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="font-medium text-[#141413] dark:text-[#F2F2EE] font-mono-code">
                        Versículos leídos: {readCount} de {totalCount}
                      </span>
                      <span className="text-[#6B6A65] dark:text-[#9CA3AF] font-mono-code">
                        {Math.round(progressRatio * 100)}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={readCount}
                      aria-valuemin={0}
                      aria-valuemax={totalCount}
                      className="h-2 w-full rounded-full bg-[#ECEBE6] dark:bg-[#23262D] overflow-hidden"
                    >
                      <div
                        className="h-full bg-[#1E3A5F] dark:bg-[#9BB7D4] transition-all duration-300"
                        style={{width: `${progressRatio * 100}%`}}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Columna derecha: Simulador de pantalla de bloqueo + permisos */}
              <div className="lg:col-span-5">
                <LockScreenSimulator
                  verse={currentVerse}
                  isEnabled={engine.lockScreenEnabled}
                  lastUpdatedAt={engine.lastUpdatedAt}
                  notificationPermissionGranted={
                    engine.notificationPermissionGranted
                  }
                  batteryOptimizationIgnored={engine.batteryOptimizationIgnored}
                  onSimulateNextHour={handleSimulateNextHour}
                  onRequestNotificationPermission={
                    handleRequestNotificationPermission
                  }
                  onToggleBatteryExclusion={handleToggleBatteryExclusion}
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'coleccion' && (
          <VerseCollectionView
            shownIds={engine.shownIds}
            currentVerseId={engine.currentVerseId}
            cycleCount={engine.cycleCount}
            onResetHistory={handleResetHistory}
          />
        )}

        {activeSection === 'codigo' && <AndroidCodeExplorer />}
      </main>

      {/* Aviso discreto de acciones del usuario */}
      {copiedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#141413] text-[#F8F8F6] dark:bg-[#F2F2EE] dark:text-[#0D0E10] text-xs font-medium shadow-lg"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copiedToast}</span>
        </div>
      )}
    </div>
  );
}

import {useMemo, useState} from 'react';
import JSZip from 'jszip';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  PackageCheck,
} from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
} from '../data/androidProjectFiles';

const CATEGORIES: Array<'Todos' | AndroidProjectFile['category']> = [
  'Todos',
  'Configuración',
  'Datos y BD',
  'Notificación y Worker',
  'Permisos y UI',
];

export function AndroidCodeExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | AndroidProjectFile['category']
  >('Todos');
  const [activeFileId, setActiveFileId] = useState<string>(
    ANDROID_PROJECT_FILES[0].id,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);

  const visibleFiles = useMemo(() => {
    if (selectedCategory === 'Todos') return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  const activeFile = useMemo(() => {
    return (
      visibleFiles.find((f) => f.id === activeFileId) ??
      visibleFiles[0] ??
      ANDROID_PROJECT_FILES[0]
    );
  }, [visibleFiles, activeFileId]);

  const handleCopyFile = async (file: AndroidProjectFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback silencioso si el portapapeles está restringido
    }
  };

  const handleDownloadFile = (file: AndroidProjectFile) => {
    const blob = new Blob([file.content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name.replace(/\s+\(.*\)$/, '');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadProjectZip = async () => {
    if (isZipping) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }

      // Incrustar el ícono oficial de Lumen Vitae como launcher PNG en Android
      try {
        const iconResponse = await fetch(
          '/assets/aistudio/app_icon_foreground_asset_0e94eef5.png',
        );
        if (iconResponse.ok) {
          const iconBuffer = await iconResponse.arrayBuffer();
          zip.file('app/src/main/res/mipmap-xxhdpi/ic_launcher.png', iconBuffer);
          zip.file(
            'app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png',
            iconBuffer,
          );
          zip.file(
            'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
            iconBuffer,
          );
          zip.file(
            'app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
            iconBuffer,
          );
        }
      } catch {
        // Si falla la lectura del asset, continúa generando el ZIP
      }

      const blob = await zip.generateAsync({type: 'blob'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'LumenVitae-Android.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setIsZipping(false);
    }
  };

  const lines = activeFile.content.split('\n');

  return (
    <section className="space-y-6">
      {/* Encabezado y descarga completa en ZIP para compilar el APK */}
      <div className="rounded-3xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <img
            src="/assets/aistudio/app_icon_foreground_asset_0e94eef5.png"
            alt="Ícono oficial de Lumen Vitae"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#E2E1DC] dark:border-[#272A30]"
          />
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#6B6A65] dark:text-[#9CA3AF]">
              <PackageCheck className="w-4 h-4 text-[#1E3A5F] dark:text-[#9BB7D4]" aria-hidden="true" />
              <span>Proyecto Android Studio listo para compilar APK</span>
            </div>
            <h2 className="text-2xl font-display font-semibold text-[#141413] dark:text-[#F2F2EE]">
              Lumen Vitae — Proyecto Android (.apk)
            </h2>
            <p className="text-sm text-[#6B6A65] dark:text-[#9CA3AF] leading-relaxed">
              Descarga el proyecto Gradle completo en <span className="font-mono-code">.zip</span> con el nombre <span className="font-medium text-[#141413] dark:text-[#F2F2EE]">Lumen Vitae</span>, tu ícono oficial incrustado en <span className="font-mono-code">mipmap</span>, los 60 versículos RVR1960 y el flujo de GitHub Actions listo para compilar el <span className="font-mono-code">.apk</span>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadProjectZip}
          disabled={isZipping}
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[48px] rounded-xl bg-[#1E3A5F] text-white dark:bg-[#9BB7D4] dark:text-[#0D0E10] text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <FolderArchive className="w-4 h-4 shrink-0" aria-hidden="true" />
          {isZipping
            ? 'Empaquetando ZIP...'
            : 'Descargar LumenVitae (.zip)'}
        </button>
      </div>

      {/* Dos formas de obtener el APK */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] p-5 space-y-2">
          <div className="text-xs font-mono-code text-[#6B6A65] dark:text-[#9CA3AF]">
            Opción 01 · En tu computadora
          </div>
          <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
            Compilar con Android Studio
          </h3>
          <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] leading-relaxed">
            Descomprime <span className="font-mono-code">LumenVitae-Android.zip</span>, ábrelo en Android Studio y selecciona <span className="font-medium text-[#141413] dark:text-[#F2F2EE]">Build → Build App Bundle(s) / APK(s) → Build APK(s)</span>. El archivo quedará en <span className="font-mono-code">app/build/outputs/apk/debug/app-debug.apk</span>.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] p-5 space-y-2">
          <div className="text-xs font-mono-code text-[#6B6A65] dark:text-[#9CA3AF]">
            Opción 02 · Sin instalar nada (en la nube)
          </div>
          <h3 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
            Compilar APK gratis con GitHub Actions
          </h3>
          <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] leading-relaxed">
            El ZIP ya incluye <span className="font-mono-code">.github/workflows/build-apk.yml</span>. Sube la carpeta a un repositorio en GitHub y en la pestaña <span className="font-medium text-[#141413] dark:text-[#F2F2EE]">Actions</span> podrás descargar directamente <span className="font-mono-code">lumen-vitae-debug-apk</span> para instalarlo en tu teléfono.
          </p>
        </div>
      </div>

      {/* Filtros del explorador de archivos */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECEBE6] dark:bg-[#16181D] rounded-xl border border-[#E2E1DC] dark:border-[#272A30] w-fit">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  const firstMatch =
                    cat === 'Todos'
                      ? ANDROID_PROJECT_FILES[0]
                      : ANDROID_PROJECT_FILES.find((f) => f.category === cat);
                  if (firstMatch) setActiveFileId(firstMatch.id);
                }}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#232730] text-[#141413] dark:text-[#F2F2EE] shadow-xs'
                    : 'text-[#6B6A65] dark:text-[#9CA3AF] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-mono-code text-[#6B6A65] dark:text-[#9CA3AF]">
          {ANDROID_PROJECT_FILES.length} archivos incluidos en el ZIP
        </span>
      </div>

      {/* Explorador en dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista de archivos */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] divide-y divide-[#ECEBE6] dark:divide-[#23262D] overflow-hidden max-h-[680px] overflow-y-auto">
          {visibleFiles.map((file) => {
            const isSelected = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveFileId(file.id)}
                className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? 'bg-[#F4F3EF] dark:bg-[#1E222B]'
                    : 'hover:bg-[#FAF9F7] dark:hover:bg-[#1A1D24]'
                }`}
              >
                <FileCode2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isSelected
                      ? 'text-[#1E3A5F] dark:text-[#9BB7D4]'
                      : 'text-[#6B6A65] dark:text-[#9CA3AF]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE] truncate">
                      {file.name}
                    </span>
                    <span className="text-[11px] font-mono-code text-[#6B6A65] dark:text-[#9CA3AF] uppercase shrink-0">
                      {file.language}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono-code text-[#6B6A65] dark:text-[#9CA3AF] truncate mt-0.5">
                    {file.path}
                  </p>
                  <p className="text-xs text-[#6B6A65] dark:text-[#9CA3AF] mt-1.5 line-clamp-2">
                    {file.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Visor de código */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E1DC] dark:border-[#272A30] bg-[#14171C] text-[#E6E6E1] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#1A1E25]">
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {activeFile.name}
              </div>
              <div className="text-xs font-mono-code text-white/55 truncate">
                {activeFile.path}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-white/15 text-xs font-medium text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Descargar
              </button>
              <button
                type="button"
                onClick={() => handleCopyFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#9BB7D4] text-[#0D0E10] text-xs font-semibold hover:bg-[#B2C9E0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copiar código
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[620px] overflow-y-auto p-4 font-mono-code text-xs leading-6">
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.03]">
                    <td className="select-none pr-4 text-right text-white/30 w-10 align-top">
                      {idx + 1}
                    </td>
                    <td className="whitespace-pre text-[#E6E6E1] align-top">
                      {line || ' '}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

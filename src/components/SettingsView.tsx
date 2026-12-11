import { useState, type ChangeEvent, type FormEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  Download,
  FileSpreadsheet,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type { GamePrompt, Participant, ParticipantGroup } from '../types';
import type { SalesRuleItem } from '../data/gamesData';
import type { Translations } from '../i18n';
import { BrandLogo } from './BrandLogo';
import {
  exportAllDataToExcel,
  parseUploadedExcelData,
  type ParsedExcelSyncData,
} from '../utils/excelSync';

interface SettingsViewProps {
  t: Translations;
  participants: Participant[];
  prompts: GamePrompt[];
  salesRules: SalesRuleItem[];
  customLogoUrl: string | null;
  eventTitle: string;
  onAddParticipant: (name: string, group: ParticipantGroup) => void;
  onImportNames: (names: string[], group: ParticipantGroup) => void;
  onToggleActive: (id: string) => void;
  onRemoveParticipant: (id: string) => void;
  onRestoreDefaultRoster: () => void;
  onApplyExcelData: (data: ParsedExcelSyncData) => void;
  onRestoreDefaultContent: () => void;
  onUploadLocalLogo: (dataUrl: string) => void;
  onClearLocalLogo: () => void;
  onEventTitleChange: (title: string) => void;
}

export function SettingsView({
  t,
  participants,
  prompts,
  salesRules,
  customLogoUrl,
  eventTitle,
  onAddParticipant,
  onImportNames,
  onToggleActive,
  onRemoveParticipant,
  onRestoreDefaultRoster,
  onApplyExcelData,
  onRestoreDefaultContent,
  onUploadLocalLogo,
  onClearLocalLogo,
  onEventTitleChange,
}: SettingsViewProps) {
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<ParticipantGroup>('sales');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);
  const [excelSyncFeedback, setExcelSyncFeedback] = useState<{
    type: 'success' | 'error';
    msg: string;
  } | null>(null);

  const handleExcelDownload = () => {
    exportAllDataToExcel(participants, prompts, salesRules);
  };

  const handleExcelUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setExcelSyncFeedback(null);
    try {
      const parsed = await parseUploadedExcelData(file);
      onApplyExcelData(parsed);

      const parts: string[] = [];
      if (parsed.participants) parts.push(`${parsed.participants.length} ${t.rosterTitle}`);
      if (parsed.prompts) parts.push(`${parsed.prompts.length} ${t.previewPromptsBtn}`);
      if (parsed.salesRules) parts.push(`${parsed.salesRules.length} ${t.rulesModalTitle}`);

      setExcelSyncFeedback({
        type: 'success',
        msg: `${t.excelUploadSuccess}${parts.length > 0 ? ` (${parts.join(' · ')})` : ''}`,
      });
    } catch {
      setExcelSyncFeedback({ type: 'error', msg: t.excelUploadError });
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddParticipant(trimmed, newGroup);
    setNewName('');
  };

  const handleImportSheet = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportFeedback(null);
    try {
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const wb = isCsv
        ? XLSX.read(await file.text(), { type: 'string' })
        : XLSX.read(await file.arrayBuffer(), { type: 'array' });

      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      if (!firstSheet) throw new Error('Empty');

      const matrix = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, {
        header: 1,
        defval: '',
        blankrows: false,
      });

      const headerKeywords = ['name', 'الاسم', 'اسم', 'guest', 'participant'];
      let nameColIdx = 0;
      let startRow = 0;

      if (matrix.length > 0) {
        const row0 = matrix[0].map((c) => String(c ?? '').trim().toLowerCase());
        const matchedIdx = row0.findIndex((c) =>
          headerKeywords.some((kw) => c.includes(kw))
        );
        if (matchedIdx !== -1) {
          nameColIdx = matchedIdx;
          startRow = 1;
        } else if (row0[0] === '#' && row0.length > 1) {
          nameColIdx = 1;
          startRow = 1;
        }
      }

      const extracted = matrix
        .slice(startRow)
        .map((row) => String(row[nameColIdx] ?? '').trim())
        .filter((val) => val.length > 0 && !['total', 'sum', 'المجموع'].includes(val.toLowerCase()));

      if (extracted.length === 0) throw new Error('No names');

      onImportNames(extracted, newGroup);
      setImportFeedback({
        type: 'success',
        msg: `${t.importSuccessMsg} (${extracted.length})`,
      });
    } catch {
      setImportFeedback({ type: 'error', msg: t.importErrorMsg });
    }
  };

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadLocalLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const groupLabel = (group: ParticipantGroup) => {
    if (group === 'manager') return t.groupManagerLabel;
    if (group === 'sales') return t.groupSalesLabel;
    return t.groupGuestLabel;
  };

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
          {t.settingsTitle}
        </h1>
        <p className="mt-1.5 text-sm text-[#94A3B8]">{t.settingsSubtitle}</p>
      </div>

      {/* Full Excel Export & Re-Upload Card */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#101522] p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                {t.excelSyncTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">{t.excelSyncDesc}</p>
            </div>
          </div>

          <div className="shrink-0 text-xs font-medium text-[#CBD5E1] whitespace-nowrap">
            {t.excelSyncSummaryLabel}:{' '}
            <span className="font-mono-num font-bold text-[#F3D37A]">
              {participants.length}
            </span>{' '}
            ·{' '}
            <span className="font-mono-num font-bold text-[#F3D37A]">
              {prompts.length}
            </span>{' '}
            ·{' '}
            <span className="font-mono-num font-bold text-[#F3D37A]">
              {salesRules.length}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExcelDownload}
            className="gold-cta inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{t.downloadExcelBtn}</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#080B12] px-5 py-2.5 text-xs font-bold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/15 whitespace-nowrap">
            <Upload className="h-4 w-4" />
            <span>{t.uploadExcelBtn}</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleExcelUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              onRestoreDefaultContent();
              setExcelSyncFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080B12] px-4 py-2.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#D4AF37]/40 hover:text-[#F3D37A] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.restoreDefaultContentBtn}</span>
          </button>
        </div>

        {excelSyncFeedback && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
              excelSyncFeedback.type === 'success'
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/35 bg-red-500/10 text-red-200'
            }`}
          >
            {excelSyncFeedback.msg}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Roster Management */}
        <div className="lg:col-span-7 rounded-2xl border border-white/8 bg-[#101522] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#D4AF37]" />
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                {t.rosterManagementTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={onRestoreDefaultRoster}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080B12] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#D4AF37]/40 hover:text-[#F3D37A] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.restoreDefaultRosterBtn}</span>
            </button>
          </div>

          <p className="text-xs text-[#94A3B8]">{t.rosterManagementDesc}</p>

          {/* Add Single Name */}
          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.addNamePlaceholder}
              className="sm:col-span-6 rounded-xl border border-white/10 bg-[#080B12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 outline-none focus:border-[#D4AF37]/60"
            />
            <select
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value as ParticipantGroup)}
              aria-label={t.addGroupLabel}
              className="sm:col-span-3 rounded-xl border border-white/10 bg-[#080B12] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none focus:border-[#D4AF37]/60"
            >
              <option value="manager">{t.groupManagerLabel}</option>
              <option value="sales">{t.groupSalesLabel}</option>
              <option value="guest">{t.groupGuestLabel}</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 gold-cta inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addParticipantBtn}</span>
            </button>
          </form>

          {/* Optional Import from Excel / CSV */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#080B12] px-4 py-3">
            <p className="text-xs text-[#94A3B8]">{t.importNamesHint}</p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#101522] px-3.5 py-2 text-xs font-semibold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/15 whitespace-nowrap">
              <Upload className="h-3.5 w-3.5" />
              <span>{t.importNamesBtn}</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleImportSheet}
                className="hidden"
              />
            </label>
          </div>

          {importFeedback && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs ${
                importFeedback.type === 'success'
                  ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/35 bg-red-500/10 text-red-200'
              }`}
            >
              {importFeedback.msg}
            </div>
          )}

          {/* Roster Table */}
          <div className="max-h-80 overflow-y-auto rounded-xl border border-white/8 bg-[#080B12]">
            <ul className="divide-y divide-white/6">
              {participants.map((p, idx) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={p.active}
                      onChange={() => onToggleActive(p.id)}
                      aria-label={t.toggleActiveLabel}
                      className="h-4 w-4 accent-[#D4AF37] cursor-pointer"
                    />
                    <span className="font-mono-num text-xs text-[#94A3B8] w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate font-medium ${
                          p.active ? 'text-[#F8FAFC]' : 'text-[#64748B] line-through'
                        }`}
                      >
                        {p.name}
                      </p>
                      <p className="text-[11px] text-[#94A3B8]">{groupLabel(p.group)}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveParticipant(p.id)}
                    aria-label={t.removeParticipantLabel}
                    className="rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Event Logo & Stage Title */}
        <div className="lg:col-span-5 rounded-2xl border border-white/8 bg-[#101522] p-6 space-y-5 self-start">
          <div className="flex items-center gap-2.5">
            <ImagePlus className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              {t.logoSectionTitle}
            </h2>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/8 bg-[#080B12] px-5 py-6">
            <BrandLogo logoUrl={customLogoUrl} size="lg" />
            <p className="text-center text-xs text-[#94A3B8]">
              {customLogoUrl ? t.logoLoadedLabel : t.logoDefaultLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#080B12] px-4 py-2.5 text-xs font-semibold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/10 whitespace-nowrap">
              <Upload className="h-4 w-4" />
              <span>{t.uploadLocalLogo}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>

            {customLogoUrl && (
              <button
                type="button"
                onClick={onClearLocalLogo}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-[#94A3B8] transition-colors hover:text-[#F8FAFC] whitespace-nowrap"
              >
                {t.removeLocalLogo}
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
              {t.eventTitleLabel}
            </label>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => onEventTitleChange(e.target.value)}
              placeholder={t.eventTitlePlaceholder}
              className="w-full rounded-xl border border-white/10 bg-[#080B12] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 outline-none focus:border-[#D4AF37]/60"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

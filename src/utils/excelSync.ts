import * as XLSX from 'xlsx';
import type {
  GamePrompt,
  GameType,
  MysterySubCategory,
  Participant,
  ParticipantGroup,
} from '../types';
import type { SalesRuleItem } from '../data/gamesData';

export interface ParsedExcelSyncData {
  participants?: Participant[];
  prompts?: GamePrompt[];
  salesRules?: SalesRuleItem[];
}

export function exportAllDataToExcel(
  participants: Participant[],
  prompts: GamePrompt[],
  salesRules: SalesRuleItem[]
): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Participants
  const participantRows: string[][] = [
    ['Name', 'Group', 'Active'],
    ...participants.map((p) => [
      p.name,
      p.group,
      p.active ? 'yes' : 'no',
    ]),
  ];
  const wsParticipants = XLSX.utils.aoa_to_sheet(participantRows);
  wsParticipants['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsParticipants, 'Participants');

  // Sheet 2: Challenges & Questions
  const challengeRows: string[][] = [
    ['Game Type', 'Sub-Category', 'Title (EN)', 'Title (AR)', 'Prompt (EN)', 'Prompt (AR)', 'Joker'],
    ...prompts.map((c) => [
      c.gameType,
      c.subCategory || '',
      c.title,
      c.titleAr,
      c.text,
      c.textAr,
      c.isJoker ? 'yes' : 'no',
    ]),
  ];
  const wsChallenges = XLSX.utils.aoa_to_sheet(challengeRows);
  wsChallenges['!cols'] = [
    { wch: 16 },
    { wch: 18 },
    { wch: 24 },
    { wch: 24 },
    { wch: 52 },
    { wch: 52 },
    { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(wb, wsChallenges, 'Challenges');

  // Sheet 3: Sales Challenge Rules
  const ruleRows: string[][] = [
    ['Title (EN)', 'Title (AR)', 'Rule (EN)', 'Rule (AR)'],
    ...salesRules.map((r) => [r.titleEn, r.titleAr, r.descEn, r.descAr]),
  ];
  const wsRules = XLSX.utils.aoa_to_sheet(ruleRows);
  wsRules['!cols'] = [{ wch: 28 }, { wch: 28 }, { wch: 55 }, { wch: 55 }];
  XLSX.utils.book_append_sheet(wb, wsRules, 'Sales Rules');

  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `AXP-Games-Data-${dateStr}.xlsx`);
}

function normalizeGroup(val: string): ParticipantGroup {
  const lower = val.trim().toLowerCase();
  if (lower === 'manager' || lower === 'managers' || lower === 'مدير' || lower === 'مدراء') {
    return 'manager';
  }
  if (lower === 'guest' || lower === 'guests' || lower === 'ضيف' || lower === 'ضيوف') {
    return 'guest';
  }
  return 'sales';
}

function normalizeBoolean(val: string, defaultVal = true): boolean {
  const lower = val.trim().toLowerCase();
  if (!lower) return defaultVal;
  if (['no', 'false', '0', 'off', 'لا', 'مبعد', 'مُبعد'].includes(lower)) return false;
  return true;
}

function normalizeGameType(val: string): Exclude<GameType, 'sales_challenge'> {
  const lower = val.trim().toLowerCase();
  if (lower.includes('knowledge') || lower.includes('معلومات')) return 'knowledge';
  if (lower.includes('quick') || lower.includes('سرعة')) return 'quick_thinking';
  if (lower.includes('funny') && !lower.includes('light')) return 'funny';
  return 'mystery';
}

function normalizeSubCategory(
  val: string,
  gameType: Exclude<GameType, 'sales_challenge'>
): Exclude<MysterySubCategory, 'all'> | undefined {
  if (gameType !== 'mystery') return undefined;
  const lower = val.trim().toLowerCase();
  if (lower.includes('icebreaker') || lower.includes('2026') || lower.includes('ذكريات')) {
    return 'icebreakers_2026';
  }
  if (lower.includes('team') || lower.includes('interaction') || lower.includes('تفاعل')) {
    return 'team_interaction';
  }
  if (lower.includes('joker') || lower.includes('جوكر')) {
    return 'joker';
  }
  return 'light_funny';
}

function findColIndex(headers: string[], candidates: string[]): number {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  for (const cand of candidates) {
    const exact = normalized.findIndex((h) => h === cand);
    if (exact !== -1) return exact;
  }
  for (const cand of candidates) {
    const partial = normalized.findIndex((h) => h.includes(cand));
    if (partial !== -1) return partial;
  }
  return -1;
}

export async function parseUploadedExcelData(file: File): Promise<ParsedExcelSyncData> {
  const isCsv = file.name.toLowerCase().endsWith('.csv');
  const wb = isCsv
    ? XLSX.read(await file.text(), { type: 'string' })
    : XLSX.read(await file.arrayBuffer(), { type: 'array' });

  const result: ParsedExcelSyncData = {};

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;

    const matrix = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: '',
      blankrows: false,
    });

    const rows = matrix
      .map((row) => (Array.isArray(row) ? row.map((c) => String(c ?? '').trim()) : []))
      .filter((row) => row.some((c) => c.length > 0));

    if (rows.length === 0) continue;

    const headers = rows[0].map((h) => h.toLowerCase());
    const lowerSheetName = sheetName.toLowerCase();

    const isChallengesSheet =
      lowerSheetName.includes('challenge') ||
      lowerSheetName.includes('التحديات') ||
      headers.some((h) => h.includes('prompt') || h.includes('game type'));

    const isRulesSheet =
      lowerSheetName.includes('rule') ||
      lowerSheetName.includes('القواعد') ||
      headers.some((h) => h.includes('rule (en)') || h.includes('rule'));

    if (isChallengesSheet) {
      const gameTypeIdx = findColIndex(rows[0], ['game type', 'gametype', 'type', 'اللعبة']);
      const subIdx = findColIndex(rows[0], ['sub-category', 'subcategory', 'sub', 'الفئة']);
      const titleEnIdx = findColIndex(rows[0], ['title (en)', 'title en', 'title', 'العنوان']);
      const titleArIdx = findColIndex(rows[0], ['title (ar)', 'title ar', 'العنوان بالعربية']);
      const textEnIdx = findColIndex(rows[0], ['prompt (en)', 'prompt', 'text (en)', 'text', 'السؤال']);
      const textArIdx = findColIndex(rows[0], ['prompt (ar)', 'text (ar)', 'النص بالعربية']);
      const jokerIdx = findColIndex(rows[0], ['joker', 'جوكر']);

      const dataRows = rows.slice(1);
      const parsedPrompts: GamePrompt[] = [];

      dataRows.forEach((row, idx) => {
        const rawTextEn = textEnIdx !== -1 ? row[textEnIdx] || '' : '';
        const rawTextAr = textArIdx !== -1 ? row[textArIdx] || '' : '';
        const rawTitleEn = titleEnIdx !== -1 ? row[titleEnIdx] || '' : '';
        const rawTitleAr = titleArIdx !== -1 ? row[titleArIdx] || '' : '';

        const text = rawTextEn || rawTextAr;
        if (!text) return;

        const gType = normalizeGameType(gameTypeIdx !== -1 ? row[gameTypeIdx] || '' : 'mystery');
        const subCategory = normalizeSubCategory(subIdx !== -1 ? row[subIdx] || '' : '', gType);
        const title = rawTitleEn || rawTitleAr || `Challenge #${idx + 1}`;
        const titleAr = rawTitleAr || title;
        const textAr = rawTextAr || text;
        const isJoker =
          subCategory === 'joker' ||
          (jokerIdx !== -1 ? normalizeBoolean(row[jokerIdx] || '', false) : false);

        parsedPrompts.push({
          id: `xl-${idx + 1}-${Date.now()}`,
          gameType: gType,
          subCategory,
          title,
          titleAr,
          text,
          textAr,
          isJoker: isJoker || undefined,
        });
      });

      if (parsedPrompts.length > 0) {
        result.prompts = parsedPrompts;
      }
      continue;
    }

    if (isRulesSheet) {
      const titleEnIdx = findColIndex(rows[0], ['title (en)', 'title en', 'title']);
      const titleArIdx = findColIndex(rows[0], ['title (ar)', 'title ar']);
      const descEnIdx = findColIndex(rows[0], ['rule (en)', 'desc (en)', 'rule', 'description']);
      const descArIdx = findColIndex(rows[0], ['rule (ar)', 'desc (ar)']);

      const parsedRules: SalesRuleItem[] = [];
      rows.slice(1).forEach((row, idx) => {
        const titleEn = (titleEnIdx !== -1 ? row[titleEnIdx] : row[0]) || '';
        const titleAr = (titleArIdx !== -1 ? row[titleArIdx] : '') || titleEn;
        const descEn = (descEnIdx !== -1 ? row[descEnIdx] : row[2] || row[1]) || '';
        const descAr = (descArIdx !== -1 ? row[descArIdx] : '') || descEn;

        if (!titleEn && !descEn) return;
        parsedRules.push({
          id: `xl-rule-${idx + 1}`,
          titleEn: titleEn || `Rule ${idx + 1}`,
          titleAr: titleAr || titleEn || `Rule ${idx + 1}`,
          descEn: descEn || descAr,
          descAr: descAr || descEn,
        });
      });

      if (parsedRules.length > 0) {
        result.salesRules = parsedRules;
      }
      continue;
    }

    // Participants sheet (or fallback single-sheet names list)
    const hasHeader = headers.some((h) =>
      ['name', 'الاسم', 'اسم', 'participant', 'guest'].some((kw) => h.includes(kw))
    );
    const nameIdx = hasHeader
      ? Math.max(0, findColIndex(rows[0], ['name', 'الاسم', 'اسم', 'participant', 'guest']))
      : headers[0] === '#' && rows[0].length > 1
      ? 1
      : 0;
    const groupIdx = hasHeader ? findColIndex(rows[0], ['group', 'team', 'المجموعة']) : -1;
    const activeIdx = hasHeader ? findColIndex(rows[0], ['active', 'status', 'مفعل', 'الحالة']) : -1;

    const dataRows = hasHeader || headers[0] === '#' ? rows.slice(1) : rows;
    const parsedParticipants: Participant[] = [];

    dataRows.forEach((row, idx) => {
      const name = (row[nameIdx] || '').trim();
      if (!name || ['total', 'sum', 'المجموع'].includes(name.toLowerCase())) return;

      const group = groupIdx !== -1 ? normalizeGroup(row[groupIdx] || '') : 'sales';
      const active = activeIdx !== -1 ? normalizeBoolean(row[activeIdx] || '', true) : true;

      parsedParticipants.push({
        id: `xl-p-${idx + 1}-${Date.now()}`,
        name,
        group,
        active,
      });
    });

    if (parsedParticipants.length > 0) {
      result.participants = parsedParticipants;
    }
  }

  if (!result.participants && !result.prompts && !result.salesRules) {
    throw new Error('No recognizable data found');
  }

  return result;
}

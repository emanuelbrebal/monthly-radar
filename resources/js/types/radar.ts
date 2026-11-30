/**
 * Espelha os enums PHP de app/Enums (docs/03-ui-inventario.md, rodapé).
 * Manter em sincronia manualmente — não há geração automática no MVP.
 */

export type TiAreaValue =
    | 'development'
    | 'data'
    | 'infrastructure'
    | 'security'
    | 'support'
    | 'it_governance'
    | 'all';

export type EditalStatusValue =
    | 'expected'
    | 'authorized'
    | 'in_preparation'
    | 'published'
    | 'registration_open'
    | 'registration_closed'
    | 'exam_done'
    | 'finished'
    | 'suspended';

export type EnrollmentStatusValue =
    | 'not_enrolled'
    | 'interested'
    | 'enrolled'
    | 'fee_paid'
    | 'venue_released'
    | 'exam_taken'
    | 'dismissed';

export type EventTypeValue =
    | 'registration_start'
    | 'registration_end'
    | 'fee_deadline'
    | 'exam'
    | 'result'
    | 'other';

export type RegimeValue = 'clt' | 'statutory' | 'temporary' | 'unknown';

export type EnrichmentStatusValue = 'pending' | 'skipped' | 'done' | 'failed';

/** Espelha `App\Enums\ContestPhase`. */
export type ContestPhaseValue =
    | 'expected'
    | 'authorized'
    | 'edital_in_preparation'
    | 'edital_published'
    | 'registration_open'
    | 'registration_closed'
    | 'enrolled'
    | 'fee_paid'
    | 'venue_released'
    | 'exam_done'
    | 'awaiting_result'
    | 'finished'
    | 'suspended';

export type RunStatusValue =
    | 'queued'
    | 'scraping'
    | 'enriching'
    | 'done'
    | 'failed';

export type RegionValue =
    | 'north'
    | 'northeast'
    | 'midwest'
    | 'southeast'
    | 'south';

export type ContestTierValue = 'elite' | 'alto' | 'intermediario' | 'entrada';

export type TierIcon = 'diamond' | 'square' | 'triangle' | 'circle';

export type TierMeta = {
    value: ContestTierValue;
    label: string;
    short: string;
    /** Forma do ícone — o nível é distinguível sem cor. */
    icon: TierIcon;
    /** Texto no claro (par com `chipClass`/`bgClass`). */
    fgClass: string;
    /** Chip completo no claro: fundo + texto + borda. */
    chipClass: string;
    /** Cor do ícone/borda no claro (>= 3:1 sobre o fundo do chip). */
    lineClass: string;
    /** Cor do ícone e do texto sobre a maleta (night). */
    onNightClass: string;
    /** Borda sobre a maleta (night). */
    onNightBorderClass: string;
};

/**
 * Espelha `ContestTier` (label + `order()`): do topo da escada para a base.
 * Classes completas (sem interpolação) para o Tailwind enxergá-las.
 */
export const CONTEST_TIERS: TierMeta[] = [
    {
        value: 'elite',
        label: 'elite',
        short: 'elite',
        icon: 'diamond',
        fgClass: 'text-tier-elite-fg',
        chipClass: 'bg-tier-elite-bg text-tier-elite-fg border-tier-elite-line',
        lineClass: 'text-tier-elite-line',
        onNightClass: 'text-tier-elite-on-night',
        onNightBorderClass: 'border-tier-elite-on-night',
    },
    {
        value: 'alto',
        label: 'alto',
        short: 'alto',
        icon: 'square',
        fgClass: 'text-tier-alto-fg',
        chipClass: 'bg-tier-alto-bg text-tier-alto-fg border-tier-alto-line',
        lineClass: 'text-tier-alto-line',
        onNightClass: 'text-tier-alto-on-night',
        onNightBorderClass: 'border-tier-alto-on-night',
    },
    {
        value: 'intermediario',
        label: 'intermediário',
        short: 'inter.',
        icon: 'triangle',
        fgClass: 'text-tier-inter-fg',
        chipClass: 'bg-tier-inter-bg text-tier-inter-fg border-tier-inter-line',
        lineClass: 'text-tier-inter-line',
        onNightClass: 'text-tier-inter-on-night',
        onNightBorderClass: 'border-tier-inter-on-night',
    },
    {
        value: 'entrada',
        label: 'entrada',
        short: 'entrada',
        icon: 'circle',
        fgClass: 'text-tier-entrada-fg',
        chipClass:
            'bg-tier-entrada-bg text-tier-entrada-fg border-tier-entrada-line',
        lineClass: 'text-tier-entrada-line',
        onNightClass: 'text-tier-entrada-on-night',
        onNightBorderClass: 'border-tier-entrada-on-night',
    },
];

/** Badge visual (docs/03-ui-inventario.md → tabela de status/evento). */
export type BadgeKind = 'pos' | 'neu' | 'neg' | 'info';

/** Forma junto da cor: o tom nunca é transmitido só por cor. */
export const TONE_ICON: Record<BadgeKind, string> = {
    pos: '✓',
    neu: '◐',
    neg: '■',
    info: '○',
};

/** Checklist sequencial — espelha a ordem de `EnrollmentStatus::order()` (Dismissed fica fora). */
export const ENROLLMENT_STEPS: Array<{
    value: EnrollmentStatusValue;
    label: string;
}> = [
    { value: 'not_enrolled', label: 'não inscrito' },
    { value: 'interested', label: 'quero fazer' },
    { value: 'enrolled', label: 'inscrito' },
    { value: 'fee_paid', label: 'taxa paga' },
    { value: 'venue_released', label: 'local de prova saiu' },
    { value: 'exam_taken', label: 'prova feita' },
];

export const EDITAL_STATUS_BADGE: Record<EditalStatusValue, BadgeKind> = {
    expected: 'info',
    authorized: 'neu',
    in_preparation: 'neu',
    published: 'neu',
    registration_open: 'pos',
    registration_closed: 'neg',
    exam_done: 'neg',
    finished: 'neg',
    suspended: 'neg',
};

export const EVENT_TYPE_BADGE: Record<EventTypeValue, BadgeKind> = {
    registration_start: 'pos',
    registration_end: 'neu',
    fee_deadline: 'neu',
    exam: 'neg',
    result: 'info',
    other: 'info',
};

export type ContestEventDto = {
    id: number;
    type: EventTypeValue;
    type_label: string;
    date: string;
    label: string | null;
};

/** Espelha `field_sources[campo]` gravado por `ContestMerger::recordFieldSource()`. */
export type FieldSourceDto = {
    url: string | null;
    fetched_at: string | null;
    origin: string;
    confidence: string;
};

export type QuarantineFitValue = 'alto' | 'médio' | 'baixo';

/** Por que a rodada semanal selecionou o concurso — docs/01-modelo-de-dados.md → "Quarentena". */
export type QuarantineInfoDto = {
    found_at?: string;
    why_selected?: string;
    fit?: QuarantineFitValue | string;
    fit_reason?: string;
    sources?: string[];
};

export type ContestDto = {
    id: number;
    slug: string;
    organ: string;
    organ_acronym: string | null;
    year: number;
    title: string;
    board: string | null;
    areas: TiAreaValue[];
    status: EditalStatusValue;
    effective_status: EditalStatusValue;
    effective_status_label: string;
    phase: ContestPhaseValue;
    phase_label: string;
    phase_tone: BadgeKind;
    is_new: boolean;
    regime: RegimeValue;
    states: string[];
    nationwide: boolean;
    registration_start: string | null;
    registration_end: string | null;
    exam_date: string | null;
    fee_cents: number | null;
    salary_min_cents: number | null;
    salary_max_cents: number | null;
    it_vacancies: number | null;
    tier: ContestTierValue | null;
    tier_label: string | null;
    tier_note: string | null;
    field_sources: Record<string, FieldSourceDto>;
    edital_url: string | null;
    registration_url: string | null;
    enrichment_status: EnrichmentStatusValue;
    enrollment_status: EnrollmentStatusValue;
    dismissed_at: string | null;
    dismissed_reason: string | null;
    quarantined_at: string | null;
    quarantine: QuarantineInfoDto | null;
    pinned_slot: number | null;
    hides_in_hours: number | null;
    events: ContestEventDto[];
    result: ExamResultDto | null;
};

export type ExamOutcomeValue = 'pending' | 'passed' | 'reserve' | 'failed';

export type ResultSourceValue = 'self_graded' | 'preliminary' | 'official';

export type BreakdownRow = { subject: string; score: number; max: number };

/** Meu resultado na prova objetiva — docs/01-modelo-de-dados.md → `exam_results`. */
export type ExamResultDto = {
    id: number;
    stage: string;
    score: number;
    max_score: number;
    cutoff_score: number | null;
    percent: number;
    cutoff_percent: number | null;
    margin: number | null;
    outcome: ExamOutcomeValue;
    outcome_label: string;
    source: ResultSourceValue;
    source_label: string;
    position: number | null;
    candidates: number | null;
    breakdown: BreakdownRow[];
    taken_on: string | null;
};

export type SourceErrorDto = { source: string; message: string };

export type SearchRunDto = {
    id: number;
    area: TiAreaValue;
    /** `refresh` = botão "atualizar acompanhados" (T8); `sweep` = varredura. */
    kind: 'sweep' | 'refresh';
    status: RunStatusValue;
    started_at: string;
    finished_at: string | null;
    counts: Record<string, number>;
    meta: { errors?: SourceErrorDto[] } & Record<string, unknown>;
};

export type AreaOption = { value: TiAreaValue; label: string };

export type StateOption = { value: string; label: string };

export type RegionOption = {
    value: RegionValue;
    label: string;
    states: StateOption[];
};

/** Botão "atualizar acompanhados" (T8): chave de LLM presente + quantos entram. */
export type RefreshInfo = {
    available: boolean;
    tracked: number;
};

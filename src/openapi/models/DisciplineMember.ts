/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { CompactCategorizedPersons } from './CompactCategorizedPersons';
import type { NameCategory } from './NameCategory';
/**
 * Payment info of a registration, hidden from clubs that do not own it.
 */
export type DisciplineMember = {
    readonly id: number;
    person: CompactCategorizedPersons;
    added_at?: string;
    category: NameCategory;
    readonly is_merge_source: boolean;
    readonly amount_due: string | null;
    readonly payment_status: string | null;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompactCategorizedPersons } from './CompactCategorizedPersons';
import type { NameCategory } from './NameCategory';
export type DisciplineMember = {
    readonly id: number;
    person: CompactCategorizedPersons;
    added_at?: string;
    category: NameCategory;
    readonly is_merge_source: boolean;
};


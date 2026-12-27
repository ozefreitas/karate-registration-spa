/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { Category } from './Category';
import type { DisciplineMember } from './DisciplineMember';
/**
 * Only admins or the event's creator may create or edit its disciplines.
 */
export type PatchedDisciplines = {
    readonly id?: number;
    event?: string;
    name?: string;
    is_team?: boolean;
    is_coach?: boolean;
    fee?: string;
    readonly individuals?: Array<DisciplineMember>;
    readonly teams?: string;
    readonly categories?: Array<Category>;
    readonly hidden_category_ids?: Array<number>;
};


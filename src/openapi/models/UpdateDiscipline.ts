/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
/**
 * Only admins or the event's creator may create or edit its disciplines.
 */
export type UpdateDiscipline = {
    name: string;
    is_team?: boolean;
    is_coach?: boolean;
    fee?: string;
    event: string;
    readonly individuals: Array<string>;
    readonly teams: Array<string>;
    categories?: Array<number>;
};


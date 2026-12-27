/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
 
import type { EncounterTypeEnum } from './EncounterTypeEnum';
import type { SeasonEnum } from './SeasonEnum';
/**
 * Only admins or the event's creator may change the price of an event.
 */
export type PatchedEvents = {
    id?: string;
    readonly individuals?: string;
    readonly is_open?: string;
    readonly is_closed?: string;
    readonly is_retification?: string;
    readonly number_registrations?: string;
    readonly has_any_team?: string;
    readonly has_any_indiv?: string;
    readonly has_coach?: string;
    readonly has_draw?: string;
    name?: string;
    location?: string;
    season?: SeasonEnum;
    start_registration?: string | null;
    end_registration?: string | null;
    retifications_deadline?: string | null;
    event_date?: string;
    description?: string | null;
    custody?: string | null;
    email_contact?: string | null;
    contact?: number | null;
    fee?: string;
    has_registrations?: boolean;
    has_categories?: boolean;
    encounter_type?: EncounterTypeEnum;
    rating?: number;
    file?: string | null;
    readonly created_by?: number | null;
};


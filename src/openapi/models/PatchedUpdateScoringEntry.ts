/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ScoringResult } from './ScoringResult';
export type PatchedUpdateScoringEntry = {
    scoring_result?: ScoringResult;
    score?: string | null;
    rank?: number | null;
    present?: boolean;
    ongoing?: boolean;
    readonly created_at?: string;
    person?: string | null;
    team?: string | null;
};


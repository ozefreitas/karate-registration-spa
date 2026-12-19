/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompactCategory } from './CompactCategory';
export type CompactBracket = {
    readonly id: number;
    category: CompactCategory;
    readonly is_team: string;
    name: string;
    is_merge_archived?: boolean;
    merged_into?: number | null;
};


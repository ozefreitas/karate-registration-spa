/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoleEnum } from './RoleEnum';
import type { TierEnum } from './TierEnum';
export type PatchedChildAccountUpdate = {
    readonly id?: number;
    username?: string;
    email?: string;
    role?: RoleEnum;
    tier?: TierEnum;
    first_name?: string;
    last_name?: string;
    profile_image?: string;
    contact?: number;
    bio?: string;
    email_contact?: string | null;
    cellphone_number?: number;
    address?: string | null;
};


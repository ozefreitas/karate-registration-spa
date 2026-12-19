/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ClubMemberStats } from '../models/ClubMemberStats';
import type { PaginatedUsersList } from '../models/PaginatedUsersList';
import type { PatchedChildAccountUpdate } from '../models/PatchedChildAccountUpdate';
import type { UserDetail } from '../models/UserDetail';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class UsersService {
    /**
     * Lists users or fetches a specific user by username.
     * @param page A page number within the paginated result set.
     * @param pageSize Number of results to return per page.
     * @returns PaginatedUsersList
     * @throws ApiError
     */
    public static usersList(
        page?: number,
        pageSize?: number,
    ): CancelablePromise<PaginatedUsersList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/',
            query: {
                'page': page,
                'page_size': pageSize,
            },
        });
    }
    /**
     * Lists the direct child accounts of the authenticated admin-like user.
     * @param page A page number within the paginated result set.
     * @param pageSize Number of results to return per page.
     * @returns PaginatedUsersList
     * @throws ApiError
     */
    public static usersChildrenList(
        page?: number,
        pageSize?: number,
    ): CancelablePromise<PaginatedUsersList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/children/',
            query: {
                'page': page,
                'page_size': pageSize,
            },
        });
    }
    /**
     * Returns profile details for one of the authenticated user's child accounts.
     * @param id
     * @returns UserDetail
     * @throws ApiError
     */
    public static usersChildrenRetrieve(
        id: number,
    ): CancelablePromise<UserDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/children/{id}/',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Returns profile details for one of the authenticated user's child accounts.
     * @param id
     * @param requestBody
     * @returns UserDetail
     * @throws ApiError
     */
    public static usersChildrenPartialUpdate(
        id: number,
        requestBody?: PatchedChildAccountUpdate,
    ): CancelablePromise<UserDetail> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/users/children/{id}/',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Returns profile details for one of the authenticated user's child accounts.
     * @param id
     * @returns void
     * @throws ApiError
     */
    public static usersChildrenDestroy(
        id: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/users/children/{id}/',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Returns member statistics per club
     * @returns ClubMemberStats
     * @throws ApiError
     */
    public static usersMembersList(): CancelablePromise<Array<ClubMemberStats>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/users/members/',
        });
    }
}

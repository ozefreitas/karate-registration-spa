import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useSnackbar } from "notistack";
import {
  deleteChildAccount,
  fetchChildAccount,
  fetchChildAccounts,
  fetchClubUsers,
  updateChildAccount,
} from "../../api";
import { CurrentSeasonService, PasswordRecoveryService, UsersService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

// Let be for now
export const useFetchClubUsersData = (username?: string, userRole?: string) => {
  return useQuery({
    queryKey: ["club-users"],
    queryFn: () => fetchClubUsers(username),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: userRole === "main_admin",
  });
};

export const useFetchChildAccountsData = (userRole?: string) => {
  return useQuery({
    queryKey: ["child-accounts"],
    queryFn: fetchChildAccounts,
    refetchOnWindowFocus: false,
    enabled: ["main_admin", "single_admin", "superuser"].includes(userRole ?? ""),
  });
};

export const useFetchChildAccountData = (id?: string) => {
  return useQuery({
    queryKey: ["child-account", id],
    queryFn: () => fetchChildAccount(Number(id)),
    refetchOnWindowFocus: false,
    enabled: Boolean(id),
  });
};

export const useUpdateChildAccountData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateChildAccount,
    onSuccess: (account) => {
      callNotiStack(
        enqueueSnackbar,
        t("adminSettings.accounts.updateSuccess"),
        "success",
      );
      queryClient.setQueryData(
        ["child-account", String(account.id)],
        account,
      );
      queryClient.invalidateQueries({ queryKey: ["child-accounts"] });
    },
    onError: (error) => {
      let message = t("adminSettings.accounts.updateError");
      if (
        axios.isAxiosError(error) &&
        typeof error.response?.data === "object" &&
        error.response.data !== null
      ) {
        const validationMessages = Object.values(
          error.response.data as Record<string, unknown>,
        )
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .filter((value): value is string => typeof value === "string");
        if (validationMessages.length > 0) {
          message = validationMessages.join(" ");
        }
      }
      callNotiStack(
        enqueueSnackbar,
        message,
        "error",
        3000,
      );
    },
  });
};

export const useDeleteChildAccount = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteChildAccount,
    onSuccess: (_data, id) => {
      callNotiStack(
        enqueueSnackbar,
        t("adminSettings.accounts.removeSuccess"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["child-accounts"] });
      queryClient.removeQueries({
        queryKey: ["child-account", String(id)],
        exact: true,
      });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("adminSettings.accounts.removeError"),
        "error",
        3000,
      );
    },
  });
};

export const useFetchClubMembersData = () => {
  return useQuery({
    queryKey: ["club-members"],
    queryFn: UsersService.usersMembersList,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

export const useFetchCurrentSeason = () => {
  return useQuery({
    queryKey: ["current-season"],
    queryFn: CurrentSeasonService.currentSeasonRetrieve,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

export const useFetchPasswordResetRequests = () => {
  return useQuery({
    queryKey: ["password-requests"],
    queryFn: PasswordRecoveryService.passwordRecoveryListRequestsRetrieve,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

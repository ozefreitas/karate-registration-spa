import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { PersonsService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

export const useDeleteMemberData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PersonsService.personsDestroy,
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("deleteModal.messages.members"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["individuals"] });
      queryClient.invalidateQueries({ queryKey: ["members-notin-event"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

export const useDeleteAllMemberData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: PersonsService.personsDeleteAllDestroy,
    onSuccess: (data: any) => {
      callNotiStack(enqueueSnackbar, data.message, "success");
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["individuals"] });
      queryClient.invalidateQueries({ queryKey: ["members-notin-event"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

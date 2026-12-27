import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { EventsService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

export const useRemoveEvent = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: EventsService.eventsDestroy,
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.deleted"),
        "success",
        5000,
      );
      queryClient.invalidateQueries({ queryKey: ["events"] });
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

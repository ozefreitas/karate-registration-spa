import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, BracketService } from "../../openapi";
import { useSnackbar } from "notistack";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

// const channel = new BroadcastChannel("match_updates");

export const useOfficializeBracket = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bracketId, data }: { bracketId: number; data: any }) =>
      BracketService.bracketOfficializeCreate(bracketId, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("draw.messages.podium"),
        "success",
      );
      //   channel.postMessage({ type: "MATCH_UPDATED" });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        error.body?.error ?? t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

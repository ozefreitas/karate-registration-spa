import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { ScoringEntryService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

const channel = new BroadcastChannel("scoring_entry_updates");

export const useUpdateScoringEntry = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      scoringEntryId,
      data,
    }: {
      scoringEntryId: number;
      data: any;
    }) => ScoringEntryService.scoringEntryUpdate(scoringEntryId, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("draw.messages.matchUpdated"),
        "success",
      );
      channel.postMessage({ type: "SCORING_ENTRY_UPDATED" });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      queryClient.invalidateQueries({ queryKey: ["event-scoring-entries"] });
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

export const usePatchScoringEntry = (userRole: string) => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      scoringEntryId,
      data,
    }: {
      scoringEntryId: number;
      data: any;
    }) => ScoringEntryService.scoringEntryPartialUpdate(scoringEntryId, data),
    onSuccess: (data: any) => {
      if (data.ongoing) {
        callNotiStack(
          enqueueSnackbar,
          userRole === "technician"
            ? t("draw.messages.liveTechnician")
            : t("draw.messages.live"),
          "success",
        );
      } else {
        callNotiStack(
          enqueueSnackbar,
          t("draw.messages.removedFromLive"),
          "success",
        );
      }

      channel.postMessage({ type: "SCORING_ENTRY_UPDATED" });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      queryClient.invalidateQueries({ queryKey: ["event-scoring-entries"] });
    },
    onError: (data: any) => {
      callNotiStack(
        enqueueSnackbar,
        data.body.non_field_errors[0] ?? t("events.messages.error"),
        "error",
        3000,
      );
    },
  });
};

import {
  QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiError, MatchService } from "../../openapi";
import { useSnackbar } from "notistack";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

const channel = new BroadcastChannel("match_updates");

const invalidateMatchQueries = (() => {
  let timer: ReturnType<typeof setTimeout>;
  return (queryClient: QueryClient) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      queryClient.invalidateQueries({ queryKey: ["event-scoring-entries"] });
    }, 100);
  };
})();

export const useUpdateMatch = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, data }: { matchId: number; data: any }) =>
      MatchService.matchUpdate(matchId, data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("draw.messages.matchUpdated"),
        "success",
      );
      channel.postMessage({ type: "MATCH_UPDATED" });
      invalidateMatchQueries(queryClient);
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

export const usePatchMatch = (userRole: string, reset?: boolean) => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, data }: { matchId: number; data: any }) =>
      MatchService.matchPartialUpdate(matchId, data),
    onSuccess: (data: any) => {
      if (data.ongoing) {
        callNotiStack(
          enqueueSnackbar,
          reset
            ? t("draw.messages.screenCleared")
            : userRole === "technician"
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

      channel.postMessage({ type: "MATCH_UPDATED" });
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

export const useAdvanceMatch = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, data }: { matchId: number; data: any }) =>
      MatchService.matchAdvanceMatchPartialUpdate(matchId, data),
    onSuccess: () => {
      callNotiStack(enqueueSnackbar, t("draw.messages.nextMatch"), "success");
      channel.postMessage({ type: "MATCH_UPDATED" });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      queryClient.invalidateQueries({ queryKey: ["event-scoring-entries"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        error.body?.error ?? t("events.messages.error"),
        "error",
        5000,
      );
    },
  });
};

export const useTrackBackMatch = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, data }: { matchId: number; data: any }) =>
      MatchService.matchTrackBackMatchPartialUpdate(matchId, data),
    onSuccess: () => {
      callNotiStack(enqueueSnackbar, t("draw.messages.previousMatch"), "success");
      channel.postMessage({ type: "MATCH_UPDATED" });
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
      queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      queryClient.invalidateQueries({ queryKey: ["event-scoring-entries"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        error.body?.error ?? t("events.messages.error"),
        "error",
        5000,
      );
    },
  });
};

export const usePatchMatchWinner = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, data }: { matchId: number; data: any }) =>
      MatchService.matchSetWinnerPartialUpdate(matchId, data),
    onSuccess: (data: any) => {
      callNotiStack(
        enqueueSnackbar,
        data.is_final
          ? t("draw.messages.finalWinner", {
              discipline: data.discipline,
              category: data.category,
            })
          : data.is_third_place
            ? t("draw.messages.thirdPlace")
            : t("draw.messages.winnerUpdated"),
        "success",
      );
      channel.postMessage({ type: "MATCH_UPDATED" });
      invalidateMatchQueries(queryClient);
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

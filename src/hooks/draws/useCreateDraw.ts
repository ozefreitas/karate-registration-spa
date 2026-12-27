import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { callNotiStack } from "../../utils/utils";
import { ApiError, BracketService } from "../../openapi";
import { useTranslation } from "react-i18next";

export const useGenerateBracketDraw = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bracketId, data }: { bracketId: number; data: any }) =>
      BracketService.bracketGenerateBracketDrawCreate(bracketId, data),
    onSuccess: async (data: any, variables) => {
      callNotiStack(enqueueSnackbar, data.message, "success", 5000);
      const bracketId = String(variables.bracketId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["brackets"] }),
        queryClient.invalidateQueries({
          queryKey: ["event-matches", bracketId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["event-scoring-entries", bracketId],
        }),
      ]);
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("events.messages.error"),
        "error",
        5000,
      );
    },
  });
};

export const useMergeBrackets = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bracketId, data }: { bracketId: number; data: any }) =>
      BracketService.bracketMergeBracketCreate(bracketId, data),
    onSuccess: (data: any) => {
      callNotiStack(enqueueSnackbar, data.message, "success", 5000);
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        typeof error.body?.error === "string"
          ? error.body.error
          : t("events.messages.error"),
        "error",
        5000,
      );
    },
  });
};

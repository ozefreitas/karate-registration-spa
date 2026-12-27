import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { ApiError, BracketService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

export const usePatchBracketPublic = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bracketId,
      isPublic,
    }: {
      bracketId: number;
      isPublic: boolean;
    }) =>
      BracketService.bracketPartialUpdate(bracketId, { public: isPublic }),
    onSuccess: (_data, variables) => {
      callNotiStack(
        enqueueSnackbar,
        variables.isPublic
          ? t("draw.messages.madePublic")
          : t("draw.messages.madePrivate"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        error.body?.error ??
          t("draw.messages.visibilityError"),
        "error",
        3000,
      );
    },
  });
};

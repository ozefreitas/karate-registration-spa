import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { ApiError, BracketService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

export const usePatchBracketPublic = () => {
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
          ? "Escalão tornado público."
          : "Escalão tornado privado.",
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["brackets"] });
    },
    onError: (error: ApiError) => {
      callNotiStack(
        enqueueSnackbar,
        error.body?.error ??
          "Não foi possível atualizar a visibilidade do escalão.",
        "error",
        3000,
      );
    },
  });
};

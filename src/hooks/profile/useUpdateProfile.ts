import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { authClient } from "../../api/apiClient";
import { callNotiStack } from "../../utils/utils";

export const useUpdateProfile = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => authClient.patch("/me/", data),
    onSuccess: () => {
      callNotiStack(enqueueSnackbar, "Perfil atualizado com sucesso!", "success");
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        "Ocorreu um erro! Tente novamente.",
        "error",
        3000,
      );
    },
  });
};

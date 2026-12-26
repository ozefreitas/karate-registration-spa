import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { authClient } from "../../api/apiClient";
import { callNotiStack } from "../../utils/utils";
import { useTranslation } from "react-i18next";

export const useUpdateProfile = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => authClient.patch("/me/", data),
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("accountProfile.updateSuccess"),
        "success",
      );
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: () => {
      callNotiStack(
        enqueueSnackbar,
        t("accountProfile.updateError"),
        "error",
        3000,
      );
    },
  });
};

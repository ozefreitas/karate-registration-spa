import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { CategoriesService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

export const useDeleteCategory = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CategoriesService.categoriesDestroy,
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("deleteModal.messages.categories"),
        "success",
        5000,
      );
      queryClient.invalidateQueries({ queryKey: ["categories"] });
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

export const useDeleteAllCategoriesData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CategoriesService.categoriesDeleteAllDestroy,
    onSuccess: (data: any) => {
      callNotiStack(enqueueSnackbar, `${data.message}!`, "success", 5000);

      queryClient.invalidateQueries({ queryKey: ["categories"] });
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

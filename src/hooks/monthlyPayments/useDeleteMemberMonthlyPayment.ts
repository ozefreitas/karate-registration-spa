import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { callNotiStack } from "../../utils/utils";
import { MonthlyPaymentsService } from "../../openapi";

export const useDeleteMonthlyMemberSubscription = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: MonthlyPaymentsService.monthlyPaymentsDestroy,
    onSuccess: () => {
      callNotiStack(
        enqueueSnackbar,
        t("deleteModal.messages.payment"),
        "success",
      );
      queryClient.invalidateQueries({
        queryKey: ["member-monthly-subscription"],
      });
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

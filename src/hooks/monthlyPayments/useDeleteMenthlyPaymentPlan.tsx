import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { MonthlyPaymentPlansService } from "../../openapi";
import { callNotiStack } from "../../utils/utils";

export const useDeleteMonthlyPaymentPlanData = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: MonthlyPaymentPlansService.monthlyPaymentPlansDestroy,
    onSuccess: () => {
      callNotiStack(enqueueSnackbar, t("deleteModal.messages.paymentPlan"), "success");
      queryClient.invalidateQueries({
        queryKey: ["monthly-subscription-plans"],
      });
    },
    onError: (data: any) => {
      const errorData = data.response?.data || {};
      if (errorData.detail) {
        callNotiStack(enqueueSnackbar, errorData.detail, "error", 3000);
      } else {
        callNotiStack(
          enqueueSnackbar,
          t("events.messages.error"),
          "error",
          3000,
        );
      }
    },
  });
};

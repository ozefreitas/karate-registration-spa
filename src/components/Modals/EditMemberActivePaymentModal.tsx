import { Typography, Grid, TextField } from "@mui/material";
import { monthlyPaymentsHooks } from "../../hooks";
import { Controller, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function EditMemberActivePaymentModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: any;
    paymentId: string;
  }>,
) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "pt-PT";
  const { enqueueSnackbar } = useSnackbar();

  const { data: singleMonthlyMemberPayment } =
    monthlyPaymentsHooks.useFetchSingleMonthlyMemberSubscriptionData(
      props.paymentId,
    );

  const patchCurrentPaymentAmount =
    monthlyPaymentsHooks.usePatchMonthlyMemberSubscriptionData();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      customAmount: "",
    },
  });

  useEffect(() => {
    setValue("customAmount", singleMonthlyMemberPayment?.amount ?? "");
  }, [singleMonthlyMemberPayment, setValue]);

  const onSubmit = (data: any) => {
    if (data.customAmount == "") {
      enqueueSnackbar(t("members.payments.invalidNumber"), {
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "center",
        },
        autoHideDuration: 5000,
        preventDuplicate: true,
      });
      setValue("customAmount", singleMonthlyMemberPayment?.amount ?? "");
    } else {
      const payload = { amount: data.customAmount };
      patchCurrentPaymentAmount.mutate({
        monthlySubscriptionId: props.paymentId,
        data: payload,
      });
      props.handleClose();
    }
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={() => {
        reset();
        props.handleClose();
      }}
      title={t("members.payments.editCurrentAmount")}
      onSubmit={handleSubmit(onSubmit)}
      size="sm"
      chipName={t("members.payments.period", {
        month: new Date(
          2024,
          Number(singleMonthlyMemberPayment?.month) - 1,
        ).toLocaleString(dateLocale, { month: "long" }),
        year: singleMonthlyMemberPayment?.year,
      })}
      disableConfirm={singleMonthlyMemberPayment?.paid}
    >
      {singleMonthlyMemberPayment?.paid ? (
        <Grid px={2}>
          {t("members.payments.paidAmountLocked")}
        </Grid>
      ) : (
        <Grid px={2}>
          {t("members.payments.editUnpaidAmount")}{" "}
          <Typography fontWeight={"bold"} color="error" component="span">
            {t("members.payments.unpaid")}
          </Typography>
          .
          <Grid mt={4}>
            <Controller
              name="customAmount"
              control={control}
              render={({ field }) => (
                <TextField
                  color="warning"
                  variant={"outlined"}
                  label={t("members.payments.newAmount")}
                  type="number"
                  slotProps={{
                    htmlInput: {
                      inputMode: "numeric",
                      pattern: "[0-9]*",
                    },
                  }}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                  }}
                  error={!!errors.customAmount}
                ></TextField>
              )}
            />
          </Grid>
        </Grid>
      )}
    </InfoBaseModal>
  );
}

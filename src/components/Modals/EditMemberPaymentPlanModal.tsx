import {
  Typography,
  Grid,
  TextField,
  MenuItem,
  FormControl,
  FormControlLabel,
  Switch,
  FormLabel,
} from "@mui/material";
import { monthlyPaymentsHooks } from "../../hooks";
import { Controller, useForm } from "react-hook-form";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function EditMemberPaymentPlan(
  props: Readonly<{
    isOpen: boolean;
    handleClose: any;
    currentQuotesConfig: any;
  }>,
) {
  const { t } = useTranslation();
  const {
    data: monthlyPaymentPlansData,
    // isLoading: isMonthlyPaymentPlansLoadng,
  } = monthlyPaymentsHooks.useFetchMonthlyPaymentPlansData();

  const patchMemberMonthlyPaymentConfig =
    monthlyPaymentsHooks.usePatchMemberMonthlyPaymentConfig();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: props.currentQuotesConfig.is_current_active
        ? ""
        : props.currentQuotesConfig.base_plan,
      custom: false,
      customAmount: null,
    },
  });

  const onSubmit = (data: any) => {
    const payload = {
      base_plan: data.name,
      custom_amount: data.customAmount,
      is_custom_active: data.custom,
    };
    patchMemberMonthlyPaymentConfig.mutate({
      monthlyPaymentConfigId: props.currentQuotesConfig.id,
      data: payload,
    });
    props.handleClose();
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={() => {
        reset();
        props.handleClose();
      }}
      title={t("members.payments.defaultAmountTitle")}
      onSubmit={handleSubmit(onSubmit)}
      size="sm"
    >
      <Typography p={2} pt={0}>
        {t("members.payments.chooseAmount")} <br />
        {t("members.payments.futureDues")} <br />
        {t("members.payments.editExistingDues")}
      </Typography>
      <Grid sx={{ p: 2 }} size={6}>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              color="warning"
              variant={"outlined"}
              label={t("members.payments.plan")}
              fullWidth
              select
              disabled={watch("custom")}
              required
              {...field}
              onChange={(e) => {
                field.onChange(e);
              }}
              error={!!errors.name}
            >
              {monthlyPaymentPlansData?.length === 0 ? (
                <MenuItem disabled>{t("members.payments.noPlans")}</MenuItem>
              ) : (
                <MenuItem sx={{ color: "lightgrey" }} value="">
                  {t("members.form.select")}
                </MenuItem>
              )}
              {monthlyPaymentPlansData?.map((item: any, index: any) => (
                <MenuItem key={index} value={item.id}>
                  {item.name} ({item.amount}€)
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Grid>
      <Grid mt={2} ml={1} size={6}>
        <Controller
          name="custom"
          control={control}
          render={({ field }) => (
            <FormControl
              sx={{ pb: 2, justifyContent: "center" }}
              component="fieldset"
              variant="standard"
            >
              <FormLabel sx={{ ml: 2, mb: 1, fontSize: 10 }}>
                {t("members.payments.customAmountOnly")}
              </FormLabel>
              <FormControlLabel
                sx={{ mr: 2, justifyContent: "flex-end" }}
                labelPlacement="start"
                label={
                  <Typography sx={{  pr: 2 }}>
                    {t("members.payments.customAmountLabel")}
                  </Typography>
                }
                control={
                  <Switch
                    {...field}
                    checked={field.value}
                    color="warning"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e.target.checked);
                    }}
                  />
                }
              ></FormControlLabel>
            </FormControl>
          )}
        />
      </Grid>
      <Grid pl={2}>
        <Controller
          name="customAmount"
          control={control}
          render={({ field }) => (
            <TextField
              color="warning"
              variant={"outlined"}
              label={t("members.payments.newAmount")}
              type="number"
              disabled={!watch("custom")}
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
              helperText={errors.customAmount?.message}
            ></TextField>
          )}
        />
      </Grid>
    </InfoBaseModal>
  );
}

import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { MonthOptions, YearOptions } from "../../config";
import { monthlyPaymentsHooks } from "../../hooks";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function AddMemberPaymentModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: () => void;
    personId: string;
    currentQuotesConfig: any;
  }>,
) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "pt-PT";
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      month: "",
      year: "",
      plan: props.currentQuotesConfig.is_current_active
        ? ""
        : props.currentQuotesConfig.base_plan,
      is_default: false,
      custom: false,
      customAmount: "",
    },
  });

  const { data: monthlyPaymentPlansData } =
    monthlyPaymentsHooks.useFetchMonthlyPaymentPlansData();
  const createMonthlyMemberSubscription =
    monthlyPaymentsHooks.useCreateMonthlyMemberSubscription();

  const closeAndReset = () => {
    reset();
    props.handleClose();
  };

  const onSubmit = (data: any) => {
    let hasErrors = false;

    if (data.year === "") {
      setError("year", { message: t("members.payments.required") });
      hasErrors = true;
    }
    if (data.month === "") {
      setError("month", { message: t("members.payments.required") });
      hasErrors = true;
    }
    if (data.plan === "" && !data.is_default && !data.custom) {
      setError("plan", { message: t("members.payments.required") });
      hasErrors = true;
    }

    if (hasErrors) {
      return;
    }

    const payload = {
      person: props.personId,
      year: data.year,
      month: data.month,
      is_default: data.is_default,
      plan: data.plan,
      customAmount: data.customAmount,
    };
    if (data.custom) {
      payload.plan = undefined;
    }

    createMonthlyMemberSubscription.mutate(payload, {
      onSuccess: closeAndReset,
    });
  };

  const isDefault = watch("is_default");
  const isCustom = watch("custom");

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={closeAndReset}
      title={t("members.payments.createTitle")}
      subheader={t("members.payments.createSubheader")}
      chipName={t("members.payments.memberDues")}
      size="sm"
      onSubmit={handleSubmit(onSubmit)}
      disableConfirm={createMonthlyMemberSubscription.isPending}
    >
      <Grid container direction="column" spacing={2} sx={{ py: 1 }}>
        <Typography color="text.secondary">
          {t("members.payments.periodPrompt")}
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="month"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  color="warning"
                  variant="outlined"
                  label={t("members.payments.month")}
                  select
                  fullWidth
                  required
                  error={!!errors.month}
                  helperText={errors.month?.message}
                  onChange={(event) => field.onChange(event.target.value)}
                >
                  <MenuItem value="">{t("members.form.select")}</MenuItem>
                  {MonthOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {new Date(2024, option.value - 1).toLocaleString(
                        dateLocale,
                        { month: "long" },
                      )}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="year"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  color="warning"
                  variant="outlined"
                  label={t("members.payments.year")}
                  select
                  fullWidth
                  required
                  error={!!errors.year}
                  helperText={errors.year?.message}
                  onChange={(event) => field.onChange(event.target.value)}
                >
                  <MenuItem value="">{t("members.form.select")}</MenuItem>
                  {YearOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
        </Grid>

        <Grid size={12} mt={3}>
          <Controller
            name="is_default"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth component="fieldset" variant="standard">
                <FormLabel sx={{ mb: 1 }}>
                  {t("members.payments.defaultAmountInstruction")}
                </FormLabel>
                <FormControlLabel
                  labelPlacement="start"
                  label={t("members.payments.useDefaultAmount")}
                  control={
                    <Switch
                      {...field}
                      checked={field.value}
                      color="warning"
                      disabled={isCustom}
                      onChange={(event) => field.onChange(event.target.checked)}
                    />
                  }
                  sx={{ justifyContent: "space-between", mx: 0 }}
                />
              </FormControl>
            )}
          />
        </Grid>

        <Grid size={12}>
          <Controller
            name="plan"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("members.payments.plan")}
                fullWidth
                select
                disabled={isDefault || isCustom}
                required={!isDefault && !isCustom}
                error={!!errors.plan}
                onChange={(event) => field.onChange(event.target.value)}
              >
                {monthlyPaymentPlansData?.length === 0 ? (
                  <MenuItem disabled>{t("members.payments.noPlans")}</MenuItem>
                ) : (
                  <MenuItem value="">{t("members.form.select")}</MenuItem>
                )}
                {monthlyPaymentPlansData?.map((item: any) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name} ({item.amount}€)
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>

        <Grid size={12} mt={3}>
          <Controller
            name="custom"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth component="fieldset" variant="standard">
                <FormLabel sx={{ mb: 1 }}>
                  {t("members.payments.customAmountInstruction")}
                </FormLabel>
                <FormControlLabel
                  labelPlacement="start"
                  label={t("members.payments.customAmount")}
                  control={
                    <Switch
                      {...field}
                      checked={field.value}
                      color="warning"
                      disabled={isDefault}
                      onChange={(event) => field.onChange(event.target.checked)}
                    />
                  }
                  sx={{ justifyContent: "space-between", mx: 0 }}
                />
              </FormControl>
            )}
          />
        </Grid>

        <Grid size={12}>
          <Controller
            name="customAmount"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("members.payments.newAmount")}
                type="number"
                fullWidth
                disabled={!isCustom || isDefault}
                slotProps={{
                  htmlInput: {
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                  },
                }}
                error={!!errors.customAmount}
                helperText={errors.customAmount?.message}
                onChange={(event) => field.onChange(event.target.value)}
              />
            )}
          />
        </Grid>
      </Grid>
    </InfoBaseModal>
  );
}

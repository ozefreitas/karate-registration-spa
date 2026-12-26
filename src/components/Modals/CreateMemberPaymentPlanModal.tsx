import {
  Typography,
  Grid,
  TextField,
  FormControl,
  FormControlLabel,
  Switch,
  FormLabel,
} from "@mui/material";
import { monthlyPaymentsHooks } from "../../hooks";
import { Controller, useForm } from "react-hook-form";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function CreateMemberPaymentPlanModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: any;
  }>,
) {
  const { t } = useTranslation();
  const createMemberMonthlyPaymentConfig =
    monthlyPaymentsHooks.useCreateMemberMonthlyPaymentPlan();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      amount: null,
      is_default: false,
    },
  });

  const onSubmit = (data: any) => {
    if (data.name === "") {
      setError("name", { message: t("members.payments.required") });
      return;
    }
    createMemberMonthlyPaymentConfig.mutate(data, {
      onSuccess: () => props.handleClose(),
    });
  };

  return (
    <InfoBaseModal
      size="sm"
      isModalOpen={props.isOpen}
      handleModalClose={() => {
        props.handleClose();
        reset();
      }}
      title={t("members.payments.createPlanTitle")}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container direction={"column"} spacing={2} mx={2}>
        <Typography>{t("members.payments.createPlanDescription")}</Typography>
        <Grid>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("members.payments.planName")}
                fullWidth
                required
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                }}
                error={!!errors.name}
                helperText={errors.name?.message}
              ></TextField>
            )}
          />
        </Grid>
        <Grid>
          <Controller
            name="amount"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("members.payments.amount")}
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
                error={!!errors.amount}
                helperText={errors.amount?.message}
              ></TextField>
            )}
          />
        </Grid>
        <Grid mt={1} size={12}>
          <Controller
            name="is_default"
            control={control}
            render={({ field }) => (
              <FormControl
                sx={{ pb: 2, justifyContent: "center" }}
                component="fieldset"
                variant="standard"
              >
                <FormLabel sx={{ mb: 1, fontSize: 13 }}>
                  {t("members.payments.defaultPlanInstruction")}
                </FormLabel>
                <FormControlLabel
                  sx={{ m: 0, justifyContent: "flex-end" }}
                  labelPlacement="start"
                  label={
                    <Typography sx={{ fontSize: 12, pr: 2 }}>
                      {t("members.payments.makeDefault")}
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
      </Grid>
    </InfoBaseModal>
  );
}

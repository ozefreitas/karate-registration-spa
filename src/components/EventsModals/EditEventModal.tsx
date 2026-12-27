import { Grid, MenuItem, TextField } from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useEffect } from "react";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { SeasonOptions } from "../../config";
import { eventsHooks } from "../../hooks";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

export default function EditEventModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: () => void;
    singleEventData: any;
  }>,
) {
  const { t } = useTranslation();
  const patchEvent = eventsHooks.usePatchEventData();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      location: "",
      season: "",
      start_registration: undefined,
      end_registration: undefined,
      retifications_deadline: undefined,
      event_date: undefined,
      description: "", // description will be edited in the main event page
      custody: "",
      email_contact: "",
      contact: "",
    },
  });

  useEffect(() => {
    if (props.singleEventData) {
      reset({
        name: props.singleEventData.name || "",
        location: props.singleEventData.location || "",
        season: props.singleEventData.season || "",
        start_registration: props.singleEventData.start_registration,
        end_registration: props.singleEventData.end_registration,
        retifications_deadline: props.singleEventData.retifications_deadline,
        event_date: props.singleEventData.event_date,
        description: props.singleEventData.description || "",
        custody: props.singleEventData.custody || "",
        email_contact: props.singleEventData.email_contact || "",
        contact: props.singleEventData.contact,
      });
    }
  }, [props.singleEventData, reset]);

  const onSubmit = (data: any) => {
    const formData = { eventId: props.singleEventData.id, data: data };
    patchEvent.mutate(formData, { onSuccess: props.handleClose });
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={props.handleClose}
      chipName={t("events.edit.chip")}
      title={
        props.singleEventData?.name
          ? t("events.edit.namedTitle", { name: props.singleEventData.name })
          : t("events.edit.title")
      }
      subheader={t("events.edit.description")}
      size="md"
      onSubmit={handleSubmit(onSubmit)}
      disableConfirm={patchEvent.isPending}
    >
      <Grid container spacing={2} sx={{ py: 1 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.form.name")}
                required
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.form.location")}
                required
                fullWidth
                error={!!errors.location}
                helperText={errors.location?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="event_date"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  label={t("events.edit.date")}
                  onChange={(date) => {
                    field.onChange(date ? date.format("YYYY-MM-DD") : "");
                  }}
                  value={field.value ? dayjs(field.value) : null}
                  slots={{ textField: TextField }}
                  enableAccessibleFieldDOMStructure={false}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.event_date,
                      helperText: errors.event_date?.message || "",
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="season"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.form.season")}
                select
                required
                fullWidth
                error={!!errors.season}
                helperText={errors.season?.message}
              >
                {SeasonOptions.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="start_registration"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  label={t("events.edit.registrationStart")}
                  onChange={(date) => {
                    field.onChange(date ? date.format("YYYY-MM-DD") : "");
                  }}
                  value={field.value ? dayjs(field.value) : null}
                  slots={{ textField: TextField }}
                  enableAccessibleFieldDOMStructure={false}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.start_registration,
                      helperText: errors.start_registration?.message || "",
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="end_registration"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  label={t("events.edit.registrationEnd")}
                  onChange={(date) => {
                    field.onChange(date ? date.format("YYYY-MM-DD") : "");
                  }}
                  value={field.value ? dayjs(field.value) : null}
                  slots={{ textField: TextField }}
                  enableAccessibleFieldDOMStructure={false}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.end_registration,
                      helperText: errors.end_registration?.message || "",
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="retifications_deadline"
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  label={t("events.edit.rectificationDeadline")}
                  onChange={(date) => {
                    field.onChange(date ? date.format("YYYY-MM-DD") : "");
                  }}
                  value={field.value ? dayjs(field.value) : null}
                  slots={{ textField: TextField }}
                  enableAccessibleFieldDOMStructure={false}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.retifications_deadline,
                      helperText: errors.retifications_deadline?.message || "",
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="custody"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.edit.organizer")}
                fullWidth
                error={!!errors.custody}
                helperText={errors.custody?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="email_contact"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.form.email")}
                fullWidth
                error={!!errors.email_contact}
                helperText={errors.email_contact?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="contact"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                color="warning"
                variant="outlined"
                label={t("events.form.phone")}
                fullWidth
                error={!!errors.contact}
                helperText={errors.contact?.message}
              />
            )}
          />
        </Grid>
      </Grid>
    </InfoBaseModal>
  );
}

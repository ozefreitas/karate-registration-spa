import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Button,
  Stack,
  Grid,
  TextField,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { eventsHooks, disciplinesHooks } from "../../hooks";
import { useNavigate, useParams } from "react-router-dom";
// import { useSnackbar } from "notistack";
import { Controller, useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function DuplicateRegistrationsModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    disciplineData: any;
    eventName: string;
  }>,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: eventId } = useParams<{ id: string }>();

  const { data: eventsData, isLoading: isEventsLoading } =
    eventsHooks.useFetchEventsData(
      1,
      110,
      undefined,
      undefined,
      false,
      undefined,
      undefined,
      undefined,
      undefined,
    );

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      eventId: "",
      disciplineId: "",
    },
  });

  const requiredInfo = watch("disciplineId") !== "" && watch("eventId") !== "";

  const { data: disciplinesData, isLoading: isDisciplineLoading } =
    disciplinesHooks.useFetchDisciplinesData(watch("eventId"), false, false);

  const addDisciplineMember = disciplinesHooks.useAddDisciplineMember();

  const onSubmit = async (formData: any) => {
    const requests =
      props.disciplineData?.individuals.map((personInfo: any) => {
        const payload = {
          disciplineId: formData.disciplineId,
          data: {
            member_id: personInfo.person.id,
            event_id: formData.eventId,
          },
        };
        return addDisciplineMember.mutateAsync(payload);
      }) ?? [];

    try {
      const results = await Promise.all(requests);
      const shouldNavigate = results.every(
        (result) => result.status !== "info",
      );
      if (shouldNavigate) {
        navigate(`/events/${formData.eventId}`);
      }
    } catch (error) {
      console.error("Failed to add one or more members:", error);
    }
  };

  return (
    <Dialog
      open={props.isModalOpen}
      onClose={() => {
        reset();
        props.handleModalClose();
      }}
      slots={{
        transition: Transition,
      }}
      fullWidth
    >
      <DialogTitle sx={{ p: 3 }}>
        <Typography variant="h5">{t("registry.copyTitle")}</Typography>
      </DialogTitle>
      <DialogContent
        sx={{
          borderBottom: "1px solid lightgrey",
          borderTop: "1px solid lightgrey",
        }}
      >
        <Grid p={2} mt={2} size={6}>
          <Controller
            name="eventId"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("registry.copyDialog.targetEvent")}
                type="text"
                fullWidth
                select
                required
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                }}
                error={!!errors.eventId}
                helperText={errors.eventId?.message}
              >
                {isEventsLoading ? (
                  <Grid container justifyContent="center" mt={1} size={12}>
                    <CircularProgress />
                  </Grid>
                ) : (
                  <>
                    {eventsData?.count === 0 ? (
                      <MenuItem disabled>{t("draw.noOptions")}</MenuItem>
                    ) : (
                      <MenuItem sx={{ color: "lightgrey" }} value="">
                        {t("draw.select")}
                      </MenuItem>
                    )}

                    {eventsData?.results
                      ?.filter((item) => item.id !== eventId)
                      .map((item, index) => (
                        <MenuItem key={index} value={item.id}>
                          {item.name} {item.season}
                        </MenuItem>
                      ))}
                  </>
                )}
              </TextField>
            )}
          />
        </Grid>
        <Grid sx={{ p: 2 }} size={6}>
          <Controller
            name="disciplineId"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("registry.copyDialog.targetDiscipline")}
                type="text"
                fullWidth
                select
                disabled={watch("eventId") === ""}
                required
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                }}
                error={!!errors.eventId}
                helperText={errors.eventId?.message}
              >
                {isDisciplineLoading ? (
                  <Grid container justifyContent="center" mt={1} size={12}>
                    <CircularProgress />
                  </Grid>
                ) : (
                  <>
                    {disciplinesData?.count === 0 ? (
                      <MenuItem disabled>{t("draw.noOptions")}</MenuItem>
                    ) : (
                      <MenuItem sx={{ color: "lightgrey" }} value="">
                        {t("draw.select")}
                      </MenuItem>
                    )}
                    {disciplinesData?.results.map((item, index: any) => (
                      <MenuItem key={index} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </>
                )}
              </TextField>
            )}
          />
        </Grid>
        {requiredInfo ? (
          <Grid p={2} pb={0}>
            <Typography>
              <Trans
                i18nKey="registry.copyDialog.summary"
                values={{
                  discipline: props.disciplineData.name,
                  event: props.eventName,
                  targetDiscipline: disciplinesData?.results.find(
                    (item: any) => item.id === watch("disciplineId"),
                  )?.name,
                  targetEvent: eventsData?.results.find(
                    (item: any) => item.id === watch("eventId"),
                  )?.name,
                }}
                components={{ b: <strong /> }}
              />
            </Typography>

            <Typography mt={2} variant="h6">
              <strong>{t("registry.copyDialog.continue")}</strong>
            </Typography>
            <Typography variant="body2">
              {t("registry.enrol.autoCategory")} <br />
              {t("registry.enrol.autoChecks")}
            </Typography>
          </Grid>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 1,
            gap: 2,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          <Button
            size="small"
            onClick={() => {
              handleSubmit(onSubmit)();
            }}
            variant="contained"
            disabled={!requiredInfo}
          >
            {t("common.confirm")}
          </Button>
          <Button size="small" onClick={props.handleModalClose}>
            {t("common.cancel")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

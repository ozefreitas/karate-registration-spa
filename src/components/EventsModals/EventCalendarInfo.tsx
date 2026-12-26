import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Button,
  Stack,
  Chip,
  Grid,
  IconButton,
} from "@mui/material";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { EncounterOptions } from "../../config";
import EventDetailCard from "./EventDetailCard";
import { Close } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getFullDate } from "../../utils/utils";
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function EventCalendarInfo(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    eventData?: any;
  }>,
) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "pt-PT";
  const navigate = useNavigate();
  const eventType = t(`events.types.${props.eventData?.encounter_type}`, {
    defaultValue:
      EncounterOptions.find(
        (item) => item.value === props.eventData?.encounter_type,
      )?.label ?? "Competition/Tournament",
  });
  const registrationState =
    props.eventData?.event_date < getFullDate()
      ? t("events.list.completed")
      : props.eventData?.is_open || props.eventData?.is_retification
        ? t("events.list.registrationsInProgress")
        : props.eventData?.is_closed
          ? t("events.list.registrationsClosed")
          : t("events.list.notStarted");
  return (

    <Dialog
      fullWidth
      maxWidth="sm"
      open={props.isModalOpen}
      onClose={props.handleModalClose}
      slots={{
        transition: Transition,
      }}
    >
      <DialogTitle
        sx={{
          borderTop: `5px solid ${EncounterOptions.find((item) => item.value === props.eventData?.encounter_type)?.color}`,
          width: "100%",
        }}
      >
        <Grid
          container
          justifyContent={"space-between"}
          alignItems={"start"}
          mt={1}
        >
          <Grid>
            <Chip
              label={eventType}
            ></Chip>
            <Typography fontWeight={"bold"} m={2} ml={1} variant="h4">
              {props.eventData?.name}
            </Typography>
          </Grid>
          <IconButton
            onClick={props.handleModalClose}
            aria-label={t("common.close")}
            sx={{ bgcolor: "#f0f0f0", "&:hover": { bgcolor: "#e0e0e0" } }}
          >
            <Close />
          </IconButton>
        </Grid>
      </DialogTitle>
      <DialogContent>
        <EventDetailCard
          date={
            props.eventData?.event_date
              ? new Date(
                  `${props.eventData.event_date}T00:00:00`,
                ).toLocaleDateString(dateLocale)
              : ""
          }
          description={props.eventData?.description}
          location={props.eventData?.location}
          type={props.eventData?.encounter_type}
          registration_state={registrationState}
        ></EventDetailCard>
      </DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 2,
            gap: 2,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          <Button sx={{ p: 1 }} size="small" onClick={props.handleModalClose}>
            {t("common.back")}
          </Button>
          <Button
            sx={{ p: 1 }}
            size="small"
            onClick={() => navigate(`${props.eventData?.id}`)}
            variant="contained"
          >
            {t("events.calendar.moreInfo")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

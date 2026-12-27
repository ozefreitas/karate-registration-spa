import { useAuth } from "../../access/GlobalAuthProvider";
import {
  Card,
  CardHeader,
  CardContent,
  Grid,
  Typography,
  Stack,
  List,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  CardActions,
  Button,
  Box,
  CircularProgress,
  Tooltip,
  TextField,
  ListItem,
} from "@mui/material";
import AddButton from "../Buttons/AddButton";
import { eventsHooks } from "../../hooks";
import InfoButton from "../Buttons/InfoButton";
import GenerateButton from "../Buttons/GenerateButton";
import SettingsButton from "../Buttons/SettingsButton";
import {
  Event,
  LocationPin,
  EventBusy,
  LocalPolice,
  Email,
  Tty,
  EditCalendar,
  ThumbUp,
  ThumbDown,
  ThumbsUpDown,
  Info,
  Delete,
  Today,
  FileDownload,
  Edit,
  HowToReg,
  DeveloperBoard,
  EmojiEvents,
  Clear,
  OpenInNew,
  Add,
} from "@mui/icons-material";
import CompInfoToolTip from "../../dashboard/CompInfoToolTip";
import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import EditEventModal from "../EventsModals/EditEventModal";
import DeleteEventModal from "../EventsModals/DeleteEventModal";
import PageInfoCard from "../info-cards/PageInfoCard";
import { callNotiStack, getFullDate } from "../../utils/utils";
import { useSnackbar } from "notistack";
import FormCard from "../../dashboard/FormCard";
import { useTranslation } from "react-i18next";

export default function EventCard() {
  const { t } = useTranslation();
  const { user: meData, userRole } = useAuth();
  const { id: eventId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [isDescriptionEdit, setIsDescriptionEdit] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
  };

  const handleEditModalOpen = () => {
    setIsEditModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setIsDeleteModalOpen(false);
  };

  const handleDeleteModalOpen = () => {
    setIsDeleteModalOpen(true);
  };

  const {
    data: singleEventData,
    isLoading: isSingleEventLoading,
    error: singleEventError,
  } = eventsHooks.useFetchSingleEventData(eventId!);

  const {
    data: eventRateData,
    isLoading: isEventRateLoading,
    error: eventRateError,
  } = eventsHooks.useFetchEventRate(eventId!);

  const rateEvent = eventsHooks.useRateEvent();

  const patchEvent = eventsHooks.usePatchEventData();
  const uploadEventFile = eventsHooks.useUploadEventFile();

  const [selected, setSelected] = useState<number>(-1);

  const handleClick = (number: number) => {
    setSelected(number);
  };

  const handleEventRating = () => {
    const data = {
      eventId: eventId!,
      data: { rating_signal: selected },
    };
    rateEvent.mutate(data, {
      onSuccess: () => {
        setSelected(-1);
      },
    });
  };

  const [description, setDescription] = useState<string>("");

  useEffect(() => {
    setDescription(singleEventData?.description ?? "");
  }, [singleEventData]);

  const handleDescriptionSubmit = (description: string) => {
    const data = { description: description };
    const event = eventId!;
    patchEvent.mutate(
      { eventId: event, data: data },
      {
        onSettled: () => {
          setIsDescriptionEdit(false);
        },
      },
    );
  };

  const { refetch: refetchRegistrationsFile } =
    eventsHooks.useExportEventRegistrationFile(eventId!);

  const handleDownloadRegistrationsFile = async () => {
    const { data } = await refetchRegistrationsFile();
    if (data) {
      const url = globalThis.URL.createObjectURL(data.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `lista_inscritos_evento_${eventId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      globalThis.URL.revokeObjectURL(url);
      callNotiStack(
        enqueueSnackbar,
        t("events.card.downloadStarted"),
        "success",
      );
    } else {
      callNotiStack(enqueueSnackbar, t("events.messages.error"), "error", 3000);
    }
  };

  const state =
    singleEventData?.is_open && !singleEventData?.is_retification
      ? t("events.card.registrationsOpen")
      : singleEventData?.is_retification
        ? t("events.card.rectificationPeriod")
        : t("events.card.registrationsClosed");

  if (singleEventError) return <Navigate to="/not_found/" />;

  return (
    <>
      <PageInfoCard
        description={t("events.card.description")}
        title={
          isSingleEventLoading
            ? ""
            : t("events.card.title", { name: singleEventData?.name })
        }
      ></PageInfoCard>
      <Grid container spacing={3} mx={{ xs: 1, sm: 2, md: 4 }} mt={4}>
        <Grid container size={12}>
          <Grid size={userRole === undefined ? 12 : { xs: 12, md: 6 }}>
            <Card elevation={4}>
              <CardHeader
                title={t("events.card.generalInfo")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent sx={{ pb: 0 }}>
                {isSingleEventLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <>
                    <Stack alignItems="center">
                      <Typography variant="h4">
                        {singleEventData?.name ?? ""}
                      </Typography>
                    </Stack>
                    <Stack sx={{ p: 2, pb: 0 }}>
                      <List>
                        <CompInfoToolTip
                          title={t("events.card.type")}
                          text={t(
                            `events.types.${singleEventData?.encounter_type}`,
                            { defaultValue: "" },
                          )}
                          icon={<Info />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.location")}
                          text={singleEventData?.location ?? ""}
                          icon={<LocationPin />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.registrationStart")}
                          text={singleEventData?.start_registration ?? ""}
                          icon={<Event />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.registrationEnd")}
                          text={singleEventData?.end_registration ?? ""}
                          icon={<EventBusy />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.rectificationDeadline")}
                          text={singleEventData?.retifications_deadline ?? ""}
                          icon={<EditCalendar />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.date")}
                          text={singleEventData?.event_date ?? ""}
                          icon={<Today />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.organizer")}
                          text={singleEventData?.custody || null}
                          icon={<LocalPolice />}
                        />
                        <CompInfoToolTip
                          title={t("events.card.email")}
                          text={
                            singleEventData?.email_contact === null ||
                            singleEventData?.email_contact === ""
                              ? null
                              : String(singleEventData?.email_contact)
                          }
                          icon={<Email />}
                        ></CompInfoToolTip>
                        <CompInfoToolTip
                          title={t("events.card.contact")}
                          text={
                            singleEventData?.contact === null
                              ? null
                              : String(singleEventData?.contact)
                          }
                          icon={<Tty />}
                        ></CompInfoToolTip>
                        {singleEventData?.has_registrations ? (
                          <CompInfoToolTip
                            title={t("events.card.registrationCount")}
                            text={singleEventData?.number_registrations.toString()}
                            icon={<HowToReg />}
                          ></CompInfoToolTip>
                        ) : null}
                      </List>
                    </Stack>
                  </>
                )}
                {userRole === undefined && (
                  <Grid
                    container
                    size={12}
                    justifyContent={"flex-end"}
                    alignItems={"center"}
                  >
                    <GenerateButton
                      disabled={!singleEventData?.has_draw}
                      label={t("events.card.viewDraws")}
                      to="draw/dynamic_view/"
                    ></GenerateButton>
                  </Grid>
                )}
              </CardContent>
            </Card>
          </Grid>
          {userRole === undefined ? null : (
            <Grid
              size={{ xs: 12, md: 6 }}
              container
              alignContent={"space-between"}
            >
              <Grid size={12}>
                <Card>
                  <CardHeader
                    title={t("events.card.files")}
                    subheader={
                      <Grid mt={1} container spacing={2}>
                        {[
                          "main_admin",
                          "single_admin",
                          "superuser",
                          "subed_club",
                        ].includes(userRole) && (
                          <Button
                            component="label"
                            color={singleEventData?.file ? "info" : "success"}
                            variant="contained"
                            size="small"
                            disabled={
                              uploadEventFile.isPending || patchEvent.isPending
                            }
                            startIcon={
                              singleEventData?.file ? <OpenInNew /> : <Add />
                            }
                          >
                            {uploadEventFile.isPending
                              ? t("events.card.uploading")
                              : singleEventData?.file
                                ? t("events.card.replaceFile")
                                : t("events.card.addFile")}
                            <input
                              hidden
                              type="file"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = "";
                                if (!file || !eventId) return;
                                uploadEventFile.mutate({ eventId, file });
                              }}
                            />
                          </Button>
                        )}
                        {singleEventData?.file &&
                          [
                            "main_admin",
                            "single_admin",
                            "superuser",
                            "subed_club",
                          ].includes(userRole) && (
                            <Button
                              variant="contained"
                              size="small"
                              color="error"
                              disabled={
                                uploadEventFile.isPending ||
                                patchEvent.isPending
                              }
                              onClick={() => {
                                if (!eventId) return;
                                patchEvent.mutate({
                                  eventId,
                                  data: { file: null },
                                });
                              }}
                              startIcon={<Delete />}
                            >
                              {t("events.card.removeFile")}
                            </Button>
                          )}
                      </Grid>
                    }
                    sx={{
                      "& .MuiCardHeader-title": {
                        fontWeight: "bold",
                      },
                    }}
                  ></CardHeader>
                  <CardContent sx={{ ml: 2, display: "flex" }}>
                    {singleEventData?.file ? (
                      <Button
                        component="a"
                        href={singleEventData.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        startIcon={<FileDownload />}
                      >
                        {t("events.card.openFile")}
                      </Button>
                    ) : (
                      <Typography variant="body2" color="textDisabled">
                        {t("events.card.noFiles")}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              {userRole === "technician" ? null : (
                <Grid size={12}>
                  <Card>
                    <CardHeader
                      title={t("events.card.notes")}
                      subheader={
                        userRole === "main_admin" ? (
                          <Button
                            sx={{ mt: 1 }}
                            variant="contained"
                            size="small"
                            color={isDescriptionEdit ? "inherit" : "warning"}
                            onClick={() =>
                              setIsDescriptionEdit((prev) => !prev)
                            }
                            startIcon={isDescriptionEdit ? <Clear /> : <Edit />}
                          >
                            {isDescriptionEdit
                              ? t("events.card.cancel")
                              : t("events.card.edit")}
                          </Button>
                        ) : null
                      }
                      sx={{
                        "& .MuiCardHeader-title": {
                          fontWeight: "bold",
                        },
                      }}
                    ></CardHeader>
                    <CardContent sx={{ pt: 0, ml: 2 }}>
                      {isDescriptionEdit ? (
                        <TextField
                          color="warning"
                          variant={"outlined"}
                          label={t("events.card.descriptionLabel")}
                          fullWidth
                          required
                          multiline
                          value={description}
                          onChange={(e) => {
                            setDescription(e.target.value);
                          }}
                        />
                      ) : singleEventData?.description === "" ? (
                        <Typography variant="body2" color="textDisabled">
                          {t("events.card.noNotes")}
                        </Typography>
                      ) : (
                        <Typography paddingLeft={1}>
                          {singleEventData?.description}
                        </Typography>
                      )}
                    </CardContent>
                    {isDescriptionEdit ? (
                      <CardActions
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          p: 2,
                        }}
                      >
                        <Button
                          size="small"
                          onClick={() => handleDescriptionSubmit(description)}
                          variant="contained"
                        >
                          {t("events.card.submit")}
                        </Button>
                      </CardActions>
                    ) : null}
                  </Card>
                </Grid>
              )}
              {userRole === "technician" ? null : (
                <Grid size={12}>
                  <Card sx={{ width: "100%" }}>
                    <CardHeader
                      title={t("events.card.rating")}
                      subheader={
                        userRole === "main_admin"
                          ? t("events.card.ratingAdminHelp")
                          : t("events.card.ratingHelp")
                      }
                      sx={{
                        "& .MuiCardHeader-title": {
                          fontWeight: "bold",
                          marginBottom: 1,
                        },
                      }}
                    ></CardHeader>
                    <CardContent sx={{ pt: 0, pb: 0, ml: 2 }}>
                      {userRole === "main_admin" ? (
                        <Typography>
                          {t("events.card.overallRating", {
                            rating: singleEventData?.rating ?? "",
                          })}
                        </Typography>
                      ) : isEventRateLoading ? (
                        <Box sx={{ display: "flex", justifyContent: "center" }}>
                          <CircularProgress />
                        </Box>
                      ) : eventRateError ? (
                        <ListItem disablePadding sx={{ m: 0 }}>
                          <ListItemButton disabled sx={{ m: 0, pb: 0 }}>
                            <ListItemText
                              primary={t("events.card.ratingError")}
                            />
                          </ListItemButton>
                        </ListItem>
                      ) : eventRateData?.code === "event_not_ended" ? (
                        <Typography variant="body2" color="textDisabled">
                          {t("events.card.ratingUnavailable")}
                        </Typography>
                      ) : eventRateData?.code === "already_rated" ? (
                        <Typography variant="body2" color="textDisabled">
                          {t("events.card.alreadyRated")}
                        </Typography>
                      ) : (
                        <Grid justifyContent="center" container spacing={2}>
                          <ListItemButton
                            selected={selected === 5}
                            onClick={() => handleClick(5)}
                          >
                            <ListItemIcon>
                              <ThumbUp
                                color="success"
                                fontSize="large"
                                sx={{ cursor: "pointer" }}
                              />
                            </ListItemIcon>
                            <ListItemText>
                              {t("events.card.ratingGood")}
                            </ListItemText>
                          </ListItemButton>
                          <ListItemButton
                            selected={selected === 2}
                            onClick={() => handleClick(2)}
                          >
                            <ListItemIcon>
                              <ThumbsUpDown
                                color="warning"
                                fontSize="large"
                                sx={{ cursor: "pointer" }}
                              />
                            </ListItemIcon>
                            <ListItemText>
                              {t("events.card.ratingAverage")}
                            </ListItemText>
                          </ListItemButton>
                          <ListItemButton
                            selected={selected === 0}
                            onClick={() => handleClick(0)}
                          >
                            <ListItemIcon>
                              <ThumbDown
                                color="error"
                                fontSize="large"
                                sx={{ cursor: "pointer" }}
                              />
                            </ListItemIcon>
                            <ListItemText>
                              {t("events.card.ratingBad")}
                            </ListItemText>
                          </ListItemButton>
                        </Grid>
                      )}
                    </CardContent>
                    {userRole === "main_admin" ? null : (
                      <CardActions sx={{ justifyContent: "flex-end" }}>
                        <Stack
                          direction={"row-reverse"}
                          sx={{
                            p: 1,
                            pt: 2,
                            gap: 1,
                            flexShrink: 0,
                          }}
                        >
                          <Button
                            size="small"
                            disabled={selected === -1}
                            onClick={handleEventRating}
                            variant="contained"
                          >
                            {t("events.card.submit")}
                          </Button>
                          <Button
                            size="small"
                            disabled={selected === -1}
                            onClick={() => setSelected(-1)}
                          >
                            {t("events.card.clearSelection")}
                          </Button>
                        </Stack>
                      </CardActions>
                    )}
                  </Card>
                </Grid>
              )}
            </Grid>
          )}
        </Grid>
        {singleEventData?.has_registrations &&
        userRole !== undefined &&
        singleEventData?.event_date > getFullDate() ? (
          <Grid container size={12}>
            <Card
              sx={{
                width: "100%",
                bgcolor:
                  singleEventData?.is_open && !singleEventData?.is_retification
                    ? "green"
                    : singleEventData?.is_retification
                      ? "#ffc40c"
                      : "red",
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  p: 2,
                  "&:last-child": {
                    paddingBottom: 2,
                  },
                }}
              >
                {isSingleEventLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Typography
                    variant="h5"
                    sx={{
                      textAlign: "center",
                      fontWeight: "bold",
                      color: singleEventData?.is_retification
                        ? "grey"
                        : "white",
                    }}
                  >
                    {t("events.card.status", { status: state })}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ) : null}
        {userRole === undefined ? null : (
          <FormCard title={t("events.card.actions")}>
            {isSingleEventLoading ? (
              <Grid container size={12} justifyContent={"center"}>
                <CircularProgress />
              </Grid>
            ) : (
              singleEventData !== undefined && (
                <Grid
                  container
                  direction="row"
                  px={5}
                  gap={5}
                  rowGap={2}
                  mb={1}
                  justifyContent={"space-evenly"}
                  alignItems={"center"}
                >
                  {["main_admin", "superuser"].includes(userRole) ||
                  meData?.id === singleEventData?.created_by ? (
                    <>
                      <Button
                        variant="contained"
                        size="medium"
                        color="error"
                        onClick={handleDeleteModalOpen}
                        startIcon={<Delete />}
                      >
                        {t("events.card.deleteEvent")}
                      </Button>
                      <SettingsButton
                        size="medium"
                        label={t("events.card.editEvent")}
                        handleOpen={handleEditModalOpen}
                      ></SettingsButton>
                    </>
                  ) : null}
                  {["main_admin", "superuser", "technician"].includes(
                    userRole,
                  ) ||
                  singleEventData?.event_date < getFullDate() ||
                  !singleEventData?.has_registrations ? null : (
                    <AddButton
                      label={t("events.card.manageRegistrations")}
                      to="individuals/"
                      borderless
                    ></AddButton>
                  )}
                  {["main_admin", "superuser", "technician"].includes(
                    userRole,
                  ) ? null : singleEventData?.has_coach ? (
                    <AddButton
                      label={t("events.card.manageCoaches")}
                      to="coaches/"
                      borderless
                      disabled={
                        singleEventData.event_date < getFullDate() ||
                        !singleEventData?.has_registrations
                      }
                    ></AddButton>
                  ) : null}
                  {["main_admin", "superuser", "technician"].includes(
                    userRole,
                  ) ? null : singleEventData?.has_any_team ? (
                    <AddButton
                      label={t("events.card.manageTeams")}
                      to="teams/"
                      borderless
                      disabled={
                        isSingleEventLoading ||
                        singleEventData.event_date < getFullDate() ||
                        !singleEventData?.has_registrations
                      }
                    ></AddButton>
                  ) : null}
                  {userRole === "main_admin" ? (
                    <InfoButton
                      label={t("events.card.viewRegistrations")}
                      to="individuals/"
                      borderless
                    ></InfoButton>
                  ) : null}
                  {singleEventData?.has_registrations &&
                  !["technician", "main_admin"].includes(userRole) ? (
                    <InfoButton
                      label={t("events.card.allRegistrations")}
                      to="all_registry/"
                      borderless
                    ></InfoButton>
                  ) : null}
                  {singleEventData?.has_categories &&
                  userRole !== "technician" ? (
                    <SettingsButton
                      size="medium"
                      label={t("events.card.viewCategories")}
                      to={`/events/${eventId!}/categories/`}
                    ></SettingsButton>
                  ) : null}
                  {singleEventData?.encounter_type === "comp" ? (
                    <GenerateButton
                      label={t("events.card.draws")}
                      to="draw/"
                    ></GenerateButton>
                  ) : null}
                  <Tooltip
                    title={t("events.card.notHeld")}
                    disableHoverListener={
                      singleEventData?.event_date < getFullDate()
                    }
                  >
                    <span>
                      <Button
                        disabled={singleEventData?.event_date >= getFullDate()}
                        startIcon={<EmojiEvents></EmojiEvents>}
                        variant="contained"
                        color="info"
                        onClick={() => navigate(`/classifications/${eventId}/`)}
                      >
                        {t("events.card.classifications")}
                      </Button>
                    </span>
                  </Tooltip>
                  {["main_admin", "superuser"].includes(userRole) &&
                  singleEventData?.has_registrations ? (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={handleDownloadRegistrationsFile}
                      startIcon={<FileDownload />}
                    >
                      {t("events.card.downloadRegistrations")}
                    </Button>
                  ) : null}
                  {["main_admin", "superuser", "technician"].includes(
                    userRole,
                  ) && singleEventData?.encounter_type === "comp" ? (
                    <Button
                      onClick={() => {
                        navigate("results_display/");
                      }}
                      disabled={singleEventData?.event_date < getFullDate()}
                      variant="contained"
                      startIcon={<DeveloperBoard />}
                    >
                      {t("events.card.resultsDisplay")}
                    </Button>
                  ) : null}
                </Grid>
              )
            )}
          </FormCard>
        )}
      </Grid>
      <DeleteEventModal
        isModalOpen={isDeleteModalOpen}
        handleModalClose={handleDeleteModalClose}
        id={eventId}
      ></DeleteEventModal>
      <EditEventModal
        handleClose={handleEditModalClose}
        isOpen={isEditModalOpen}
        singleEventData={singleEventData}
      ></EditEventModal>
    </>
  );
}

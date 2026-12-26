import { useAuth } from "../../access/GlobalAuthProvider";
import {
  TextField,
  MenuItem,
  List,
  ListItem,
  ListItemButton,
  Grid,
  CardActions,
  Button,
  ListItemIcon,
  CircularProgress,
  FormControl,
  Stack,
  FormControlLabel,
  Switch,
  FormHelperText,
  Tooltip,
  ListItemText,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import { notificationsHooks, adminHooks, eventsHooks } from "../../hooks";
import FormCard from "../../dashboard/FormCard";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Add, NotificationsOff } from "@mui/icons-material";
import NotificationActionModal from "./NotificationActionModal";
import {
  getNotificationTypeIcon,
  NotificationTypeOptions,
} from "../../dashboard/config";
import { PaymentTypes } from "../../config";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { Notifications } from "../../openapi";
import { useTranslation } from "react-i18next";

export default function NotificationManagerPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const { data: clubUserData } = adminHooks.useFetchClubUsersData(
    undefined,
    userRole,
  );
  const { data: notificationData, isLoading: isNotificationDataLoading } =
    notificationsHooks.useFetchNotificationsData(
      1,
      100,
      "",
      undefined,
      undefined,
      selectedUserId,
    );
  const createNotification = notificationsHooks.useCreateNotification();
  const createAllClubsNotification =
    notificationsHooks.useCreateAllClubsNotification();
  const removeNotification = notificationsHooks.useRemoveNotification();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedNotificationId, setSelectedNotificationId] =
    useState<string>("");

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      notification: "",
      club_user: "",
      noti_all: false,
      type: "none",
      payment_object: "none",
      can_remove: true,
      target_event: "",
    },
  });

  const onSubmit = async (data: any) => {
    const shouldRefetch = [
      "registrations_closing",
      "registrations_close",
      "open_registrations",
      "draw_available",
      "draw_patched",
      "classifications_available",
      "rate_event",
    ].includes(formType);
    if (data.notification === "") {
      setError("notification", {
        message: t("notifications.manager.required"),
      });
      return;
    }
    if (!data.noti_all && data.club_user === "") {
      setError("club_user", {
        message: t("notifications.manager.required"),
      });
      return;
    }
    if (shouldRefetch && data.target_event === "") {
      setError("target_event", {
        message: t("notifications.manager.required"),
      });
      return;
    }
    if (data.noti_all) {
      createAllClubsNotification.mutateAsync(data, {
        onSuccess: () => {
          reset();
        },
      });
    } else {
      createNotification.mutate(data, {
        onSuccess: () => {
          reset();
        },
      });
    }
  };

  const {
    data: eventsData,
    isLoading: isEventsLoading,
    refetch,
    isFetching,
    isFetched,
    isStale,
  } = eventsHooks.useFetchEventsData(1, 100);

  const formType = watch("type");

  useEffect(() => {
    const shouldRefetch = [
      "registrations_closing",
      "registrations_close",
      "open_registrations",
      "draw_available",
      "draw_patched",
      "classifications_available",
      "rate_event",
    ].includes(formType);

    if (shouldRefetch && !isFetching && !isFetched) {
      refetch();
    } else if (shouldRefetch && !isFetching && isFetched && isStale) {
      refetch();
    }
  }, [formType, isFetching, isStale, isFetched, refetch]);

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleModalOpen = () => {
    setIsModalOpen(true);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedUserId(event.target.value);
  };

  const handleClick = (notificationId: string) => {
    setSelectedNotificationId(notificationId);
    handleModalOpen();
  };

  return (
    <>
      <PageInfoCard
        description={t("notifications.manager.description")}
        title={t("notifications.manager.title")}
      ></PageInfoCard>
      <Grid container spacing={2} m={{ xs: 1, sm: 2, md: 4 }}>
        <FormCard title={t("notifications.manager.active")}>
          <Grid size={12} p={2}>
            <TextField
              color="warning"
              variant={"outlined"}
              label={t("notifications.manager.clubAssociated")}
              select
              fullWidth
              value={selectedUserId}
              onChange={handleChange}
            >
              {clubUserData ? (
                <MenuItem sx={{ color: "lightgrey" }} value="">
                  {t("notifications.manager.select")}
                </MenuItem>
              ) : (
                <MenuItem disabled>
                  {t("notifications.manager.noOptions")}
                </MenuItem>
              )}
              {clubUserData?.data.map((item: any, index: string) => (
                <MenuItem key={index} value={item.id}>
                  {item.username}
                </MenuItem>
              ))}
            </TextField>
            <List sx={{ mt: 1 }}>
              {selectedUserId === "" ? (
                <Card
                  variant="outlined"
                  sx={{ borderColor: "divider", borderRadius: 3 }}
                >
                  <CardContent
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      gap: 1,
                      py: 3,
                    }}
                  >
                    <Typography variant="body2" color="textDisabled">
                      {t("notifications.manager.selectClub")}
                    </Typography>
                  </CardContent>
                </Card>
              ) : isNotificationDataLoading ? (
                <Grid container justifyContent="center" mt={1} size={12}>
                  <CircularProgress />
                </Grid>
              ) : notificationData?.results.length === 0 ? (
                <Card
                  variant="outlined"
                  sx={{ borderColor: "divider", borderRadius: 3 }}
                >
                  <CardContent
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      gap: 1,
                      py: 3,
                    }}
                  >
                    <NotificationsOff color="disabled"></NotificationsOff>
                    <Typography variant="body2" color="textDisabled">
                      {t("notifications.manager.noClubNotifications")}
                    </Typography>
                  </CardContent>
                </Card>
              ) : (
                <Grid
                  borderRadius={5}
                  bgcolor={"#bad7ff63"}
                  p={1}
                  width={"100%"}
                >
                  {notificationData?.results.map(
                    (notification: Notifications, index: any) => (
                      <ListItem sx={{ m: 0, p: 0.5 }} key={index}>
                        <Tooltip title={t("notifications.manager.delete")}>
                          <span style={{ width: "100%" }}>
                            <ListItemButton
                              sx={{ pr: 2 }}
                              onClick={() =>
                                handleClick(notification.id.toString())
                              }
                            >
                              <ListItemIcon>
                                {getNotificationTypeIcon(notification.type!)}
                              </ListItemIcon>
                              <ListItemText
                                primary={notification.notification}
                              ></ListItemText>
                            </ListItemButton>
                          </span>
                        </Tooltip>
                      </ListItem>
                    ),
                  )}
                </Grid>
              )}
            </List>
          </Grid>
        </FormCard>
        <FormCard title={t("notifications.manager.create")}>
          <Grid m={2} container size={12} spacing={3} alignItems={"center"}>
            <Grid size={6}>
              <Controller
                name="club_user"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("notifications.manager.clubToNotify")}
                    type="text"
                    fullWidth
                    disabled={watch("noti_all")}
                    select
                    required
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.club_user}
                    helperText={errors.club_user?.message}
                  >
                    {clubUserData ? (
                      <MenuItem sx={{ color: "lightgrey" }} value="">
                        {t("notifications.manager.select")}
                      </MenuItem>
                    ) : (
                      <MenuItem disabled>
                        {t("notifications.manager.noOptions")}
                      </MenuItem>
                    )}
                    {clubUserData?.data
                      .sort((a: any, b: any) =>
                        a.username.localeCompare(b.username),
                      )
                      .map((item: any) => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.username}
                        </MenuItem>
                      ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid container justifyContent={"flex-end"} size={6}>
              <Controller
                name="noti_all"
                control={control}
                render={({ field }) => (
                  <FormControl component="fieldset" variant="standard">
                    <Stack spacing={1}>
                      <FormControlLabel
                        labelPlacement="start"
                        control={
                          <Switch
                            sx={{ ml: 2 }}
                            {...field}
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                            }}
                            name="noti_all"
                          />
                        }
                        label={t("notifications.manager.notifyAllClubs")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {!!errors.noti_all && (
                        <FormHelperText error sx={{ marginLeft: "14px" }}>
                          {errors.noti_all?.message}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={12}>
              <Controller
                name="notification"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("notifications.manager.content")}
                    type="text"
                    fullWidth
                    multiline
                    required
                    maxRows={8}
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.notification}
                    helperText={errors.notification?.message}
                  ></TextField>
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("notifications.manager.type")}
                    type="text"
                    fullWidth
                    select
                    required
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.type}
                    helperText={errors.type?.message}
                  >
                    {NotificationTypeOptions.filter(
                      (item) =>
                        !["reset", "member_request"].includes(item.value),
                    ).map((item: any, index: any) => (
                      <MenuItem key={index} value={item.value}>
                        {t(`notifications.${item.value}`, {
                          defaultValue: item.label,
                        })}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            {["payment_available", "payment_overdue"].includes(
              watch("type"),
            ) ? (
              <Grid size={6}>
                <Controller
                  name="payment_object"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      color="warning"
                      variant={"outlined"}
                      label={t("notifications.manager.paymentType")}
                      type="text"
                      fullWidth
                      select
                      required
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                      error={!!errors.payment_object}
                      helperText={errors.payment_object?.message}
                    >
                      <MenuItem sx={{ color: "lightgrey" }} value="none">
                        {t("notifications.manager.select")}
                      </MenuItem>
                      {PaymentTypes.map((item: any, index: any) => (
                        <MenuItem key={index} value={item.value}>
                          {t(
                            `notifications.manager.paymentTypes.${item.value}`,
                            { defaultValue: item.label },
                          )}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            ) : [
                "registrations_closing",
                "registrations_close",
                "open_registrations",
                "classifications_available",
                "draw_available",
                "draw_patched",
                "rate_event",
                "member_updated",
              ].includes(watch("type")) ? (
              <Grid size={6}>
                <Controller
                  name="target_event"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      color="warning"
                      variant="outlined"
                      label={t("notifications.manager.targetEvent")}
                      fullWidth
                      select
                      required
                      {...field}
                      error={!!errors.target_event}
                      helperText={errors.target_event?.message}
                    >
                      {isEventsLoading
                        ? [
                            <MenuItem
                              key="loading"
                              disabled
                              sx={{ justifyContent: "center" }}
                            >
                              <CircularProgress size={20} />
                            </MenuItem>,
                          ]
                        : [
                            eventsData?.count === 0 ? (
                              <MenuItem key="empty" disabled>
                                {t("notifications.manager.noOptions")}
                              </MenuItem>
                            ) : (
                              <MenuItem
                                key="none"
                                sx={{ color: "lightgrey" }}
                                value=""
                              >
                                {t("notifications.manager.select")}
                              </MenuItem>
                            ),
                            ...(eventsData?.results ?? []).map((item: any) => (
                              <MenuItem key={item.id} value={item.id}>
                                {item.name} {item.season}
                              </MenuItem>
                            )),
                          ]}
                    </TextField>
                  )}
                />
              </Grid>
            ) : null}
            <Grid container size={6}>
              <Controller
                name="can_remove"
                control={control}
                render={({ field }) => (
                  <FormControl component="fieldset" variant="standard">
                    <Stack spacing={1}>
                      <FormControlLabel
                        labelPlacement="start"
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                            }}
                            name="can_remove"
                          />
                        }
                        label={t("notifications.manager.canRemove")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {!!errors.can_remove && (
                        <FormHelperText error sx={{ marginLeft: "14px" }}>
                          {errors.can_remove?.message}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>
          <CardActions
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={() => handleSubmit(onSubmit)()}
              startIcon={<Add />}
            >
              {t("notifications.manager.notify")}
            </Button>
          </CardActions>
        </FormCard>
      </Grid>

      {selectedNotificationId === "" ? null : (
        <NotificationActionModal
          isModalOpen={isModalOpen}
          handleModalClose={handleModalClose}
          handleModalOpen={handleModalOpen}
          id={selectedNotificationId}
          mutation={removeNotification.mutate}
          setSelected={setSelectedNotificationId}
        ></NotificationActionModal>
      )}
    </>
  );
}

import {
  Grid,
  Card,
  Typography,
  Pagination,
  CircularProgress,
  CardContent,
  IconButton,
  Tooltip,
} from "@mui/material";
import { notificationsHooks } from "../../hooks";
import { useState } from "react";
import {
  getNotificationTypeIcon,
  NotificationTypeOptions,
} from "../../dashboard/config";
import { formatDateTime, formatTimeDifference } from "../../utils/utils";
import {
  Delete,
  KeyboardArrowRight,
  NotificationsOff,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import NotificationsFilters from "../../components/filter_drawers/NotificationsFilters";
import NotificationsOrdering from "../../components/filter_drawers/NotificationsOrdering";
import { useForm } from "react-hook-form";
import { ColoredIconBox } from "../../components/icon-utils/boxes";
import { useTranslation } from "react-i18next";

const notificationFilterDefaults: Record<string, boolean | undefined> =
  Object.fromEntries([
    ...NotificationTypeOptions.map((option) => [option.value, false]),
    ["canRemove", undefined],
  ]);

const NotificationsPage = (props: { me: any }) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en")
    ? "en-US"
    : "pt-PT";
  const [page, setPage] = useState<number>(1);
  const [pageSize, _] = useState<number>(10);
  const [selectedTypes, setSelectedTypes] = useState<string>("");
  const navigate = useNavigate();

  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const removeNotification = notificationsHooks.useRemoveNotification();

  const handleFollowingAction = (noti: any) => {
    const noti_type = noti.type;
    if (noti_type === "create_member") {
      navigate("/members/");
    } else if (noti_type === "member_updated") {
      navigate(`/members/${noti.target_person}/?section=personal_info`);
    } else if (noti_type === "rate_event") {
      navigate(`/events/${noti.target_event.id}/`);
    } else if (noti_type === "reset") {
      navigate("/settings/");
    } else if (noti_type === "classifications_available") {
      navigate("/classifications/");
    } else if (noti_type === "member_request") {
      navigate("/settings/?section=members_manager");
    } else if (noti_type === "payment_overdue") {
      navigate(`/members/${noti.target_person}/?section=payments_management`);
    } else if (noti_type === "draw_available") {
      navigate(`/events/${noti.target_event.id}/draw/`);
    } else if (noti_type === "draw_patched") {
      navigate(`/events/${noti.target_event.id}/draw/`);
    } else if (noti_type === "exam_prop") {
      navigate("/settings/?section=members_manager");
    } else if (
      [
        "open_registrations",
        "registrations_closing",
        "registrations_close",
      ].includes(noti_type)
    ) {
      navigate("/events/");
    }
  };

  const {
    control: filtersControl,
    watch: filtersWatch,
    reset: filtersReset,
    formState: { dirtyFields: filtersDirtyFields },
  } = useForm<Record<string, boolean | undefined>>({
    defaultValues: notificationFilterDefaults,
  });

  const {
    control: orderControl,
    watch: orderWatch,
    reset: orderReset,
    formState: { dirtyFields: orderDirtyFields },
  } = useForm({
    defaultValues: {
      notification: "",
      type: "",
      created_at: "-created_at",
    },
  });

  const filtersChangedCount = Object.keys(filtersDirtyFields).length;
  const orderChangedCount = Object.keys(orderDirtyFields).length;

  const [orderFields, setOrderFields] = useState([
    {
      key: "notification",
      label: "notifications.ordering.notification",
      options: ["notification", "-notification"],
    },
    {
      key: "type",
      label: "notifications.ordering.type",
      options: ["type", "-type"],
    },
    {
      key: "created_at",
      label: "notifications.ordering.created_at",
      options: ["created_at", "-created_at"],
    },
  ]);

  const ordering = orderFields
    .map((f: any) => orderWatch(f.key)) // get value from react-hook-form
    .filter(Boolean)
    .join(",");

  const { data: notificationsData, isLoading: isNotificationsLoading } =
    notificationsHooks.useFetchNotificationsData(
      page,
      pageSize,
      ordering,
      selectedTypes,
      filtersWatch("canRemove"),
      ["superuser", "main_admin", "single_admin"].includes(props.me.role)
        ? props.me.id
        : undefined,
    );

  return (
    <>
      <PageInfoCard
        description={
          <p>
            {t("notifications.page.descriptionBefore")}
            <strong>{t("notifications.page.proceedAction")}</strong>
            {t("notifications.page.descriptionAfter")}
          </p>
        }
        title={t("notifications.page.title")}
      ></PageInfoCard>
      <Grid
        size={12}
        container
        spacing={2}
        sx={{ width: "100%", mx: 0, px: { xs: 2, sm: 3 } }}
      >
        <Grid
          mt={3}
          size={12}
          container
          alignItems="center"
          justifyContent="space-between"
          rowGap={1}
          columnGap={2}
        >
          {isNotificationsLoading ? (
            <Grid
              container
              justifyContent={"center"}
              alignItems={"center"}
              sx={{ minHeight: 40 }}
            >
              <CircularProgress />
            </Grid>
          ) : notificationsData?.count === 0 ? null : (
            <Typography ml={{ xs: 1, sm: 2 }} color="text.secondary">
              {t(
                notificationsData?.count === 1
                  ? "notifications.page.count_one"
                  : "notifications.page.count_other",
                { count: notificationsData?.count },
              )}
            </Typography>
          )}
          <Grid
            container
            spacing={1}
            alignItems="center"
            justifyContent={{ xs: "space-between", sm: "flex-end" }}
            mx={1}
          >
            <NotificationsOrdering
              isLoading={isNotificationsLoading}
              control={orderControl}
              reset={orderReset}
              changedCount={orderChangedCount}
              orderFields={orderFields}
              setOrderFields={setOrderFields}
            ></NotificationsOrdering>
            <NotificationsFilters
              isLoading={isNotificationsLoading}
              control={filtersControl}
              reset={filtersReset}
              changedCount={filtersChangedCount}
              setSelectedTypes={setSelectedTypes}
              userRole={props.me.role}
            ></NotificationsFilters>
          </Grid>
        </Grid>
        {isNotificationsLoading ? (
          <Grid
            height={100}
            container
            justifyContent={"center"}
            alignItems={"center"}
          >
            <CircularProgress />
          </Grid>
        ) : notificationsData?.count === 0 ? (
          <Card
            variant="outlined"
            sx={{ borderColor: "divider", width: "100%", mt: 2, mx: 1 }}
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
              <NotificationsOff color="disabled" />
              <Typography variant="body2" color="textDisabled">
                {t("notifications.page.noResults")}
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container size={12} m={1}>
            {notificationsData?.results.map((item: any, index: any) => (
              <Card
                sx={{
                  width: "100%",
                  transition: "0.3s",
                  border: 2,
                  borderColor: "transparent",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: 6,
                    borderColor: "red",
                  },
                }}
                key={index}
              >
                <CardContent
                  sx={{
                    py: 2,
                    pl: { xs: 2, md: 4 },
                    pr: 0,
                    display: "flex",
                    "&:last-child": {
                      paddingBottom: 2,
                    },
                  }}
                >
                  <Grid container alignItems={"center"} pr={1}>
                    <ColoredIconBox
                      icon={getNotificationTypeIcon(item.type)}
                      bgColor={"red"}
                      color={"#fff"}
                      border={"none"}
                    ></ColoredIconBox>
                  </Grid>
                  <Grid container alignItems={"center"} size={12} px={4}>
                    <Typography width={"100%"}>{item.notification}</Typography>
                    <Typography variant="body2" color="textDisabled">
                      {new Date(item.created_at).toLocaleDateString(dateLocale)}{" "}
                      {t("notifications.page.at")}{" "}
                      {formatDateTime(item.created_at, "hour", dateLocale)} (
                      {formatTimeDifference(item.created_at, dateLocale)})
                    </Typography>
                  </Grid>
                  <Grid container alignContent={"space-around"}>
                    <Tooltip
                      title={t("notifications.page.remove")}
                      placement="top-start"
                    >
                      <span>
                        <IconButton
                          disabled={!item.can_remove}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification.mutate(item.id);
                          }}
                          aria-label={t("notifications.page.deleteAriaLabel")}
                        >
                          <Delete
                            color={item.can_remove ? "error" : "disabled"}
                          />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip
                      title={t("notifications.page.proceed")}
                      placement="bottom-end"
                    >
                      <span>
                        <IconButton
                          onClick={() => {
                            handleFollowingAction(item);
                          }}
                          aria-label={t("notifications.page.actionAriaLabel")}
                          disabled={
                            item.type === "none" ||
                            item.type === "administrative"
                          }
                        >
                          <KeyboardArrowRight
                            color={
                              item.type === "none" ||
                              item.type === "administrative"
                                ? "disabled"
                                : "success"
                            }
                          />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Grid>
        )}
        {notificationsData?.results.length === 0 ? null : (
          <Grid size={12} mt={3} container justifyContent={"center"}>
            <Pagination
              count={Math.ceil(notificationsData?.count ?? 0 / pageSize) ?? 0}
              page={page}
              onChange={handleChange}
              color="primary"
            />
          </Grid>
        )}
      </Grid>
    </>
  );
};

export default NotificationsPage;

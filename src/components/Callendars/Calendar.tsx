import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Grid,
  Chip,
  Card,
  CircularProgress,
  ListItem,
  ListItemText,
  Button,
  Tooltip,
} from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { EncounterOptions } from "../../config";
import EventCalendarInfo from "../EventsModals/EventCalendarInfo";
import { adminHooks, eventsHooks } from "../../hooks";
import { useNavigate, useSearchParams } from "react-router-dom";
import MonthYearPicker from "./MonthYearPicker";
import ListDayEventsModal from "../EventsModals/ListDayEventsModal";
import { useTranslation } from "react-i18next";
const navigationButtonSx = {
  bgcolor: "background.paper",
  color: "text.primary",
  border: "1px solid",
  borderColor: "divider",
  "&:hover": {
    bgcolor: "action.hover",
    borderColor: "text.secondary",
  },
};

function getEventKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay(); // 0 = Sunday
}

export default function Calendar(
  props: Readonly<{ filters: any; resetFilters: any }>,
) {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "pt-PT";
  const [currentView, _] = useState(() => {
    return localStorage.getItem("eventsView") ?? "calendar";
  });

  useEffect(() => {
    refetch();
  }, [currentView]);

  const navigate = useNavigate();
  const [isEventInfoModalOpen, setIsEventInfoModalOpen] =
    useState<boolean>(false);

  const handleModalOpen = () => {
    setIsEventInfoModalOpen(true);
  };
  const handleModalClose = () => {
    setIsEventInfoModalOpen(false);
  };

  const today = new Date();
  const [clickedEventData, setClickedEventData] = useState(undefined);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [currentSeason, setCurrentSeason] = useState<string>("");
  console.log(currentSeason);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);

  const handleListModalOpen = () => {
    setListModalOpen(true);
  };
  const handleListModalClose = () => {
    setListModalOpen(false);
  };

  const [clickedDay, setClickedDay] = useState<string>("");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const paramMonth = searchParams.get("month") ?? String(today.getMonth() + 1);
  const paramYear = searchParams.get("year") ?? String(today.getFullYear());

  useEffect(() => {
    setMonth(Number(paramMonth));
    setYear(Number(paramYear));
  }, [paramMonth, paramYear]);

  const changeMonth = (number: string) => {
    setSearchParams((prev) => {
      prev.set("month", number);
      return prev;
    });
  };

  const changeYear = (number: string) => {
    setSearchParams((prev) => {
      prev.set("year", number);
      return prev;
    });
  };

  const handlePrev = () => {
    if (month === 1) {
      setMonth(12);
      changeMonth("12");
      setYear((y) => y - 1);
      changeYear(String(year - 1));
    } else {
      changeMonth(String(month - 1));
      setMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (month === 12) {
      setMonth(1);
      changeMonth("1");
      setYear((y) => y + 1);
      changeYear(String(year + 1));
    } else {
      changeMonth(String(month + 1));
      setMonth((m) => m + 1);
    }
  };

  const handleHoje = () => {
    setMonth(today.getMonth() + 1);
    setYear(today.getFullYear());
    changeMonth(String(today.getMonth() + 1));
    changeYear(String(today.getFullYear()));
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  // Build grid cells: leading empty + day cells
  const cells: any = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  const isToday = (day: number) =>
    day &&
    today.getFullYear() === year &&
    today.getMonth() + 1 === month &&
    today.getDate() === day;

  const { data } = adminHooks.useFetchCurrentSeason();

  useEffect(() => {
    if (data?.season) {
      setCurrentSeason(data.season);
    }
  }, [data]);

  const {
    data: eventsData,
    isLoading: isEventsDataLoading,
    error: eventsError,
    refetch,
  } = eventsHooks.useFetchEventsData(
    1,
    101,
    undefined,
    undefined,
    undefined,
    props.filters("has_teams") === false ? undefined : true,
    props.filters("has_categories") === false ? undefined : true,
    props.filters("has_registrations") === false ? undefined : true,
    `${year}-${month <= 9 ? "0" : ""}${month.toString()}`,
    undefined,
    props.filters("isOngoing") === false ? undefined : true,
    currentView === "calendar",
  );

  return (
    <Grid
      size={12}
      sx={{
        fontFamily: "inherit",
        bgcolor: "background.default",
        color: "text.primary",
        minHeight: "100%",
      }}
    >
      {/* Header */}
      <Grid
        container
        alignItems={"center"}
        justifyContent={"center"}
        mb={3}
        spacing={3}
      >
        <IconButton
          onClick={handlePrev}
          aria-label={t("events.calendar.previousMonth")}
          sx={navigationButtonSx}
        >
          <ChevronLeft />
        </IconButton>
        <Tooltip title={t("events.calendar.selectMonthYear")} placement="top">
          <Typography
            variant="h5"
            color="info"
            fontWeight={700}
            onClick={() => setPickerOpen(true)}
            sx={{
              minWidth: 260,
              textAlign: "center",
              cursor: "pointer",
              userSelect: "none",
              "&:hover": {
                color: "error.main",
                transform: "translateY(-3px)",
              },
              transition: "0.15s ease",
            }}
          >
            {new Date(year, month - 1, 1).toLocaleString(dateLocale, {
              month: "long",
            })}{" "}
            {year}
          </Typography>
        </Tooltip>
        <IconButton
          onClick={handleNext}
          aria-label={t("events.calendar.nextMonth")}
          sx={navigationButtonSx}
        >
          <ChevronRight />
        </IconButton>
        <Tooltip title={t("events.calendar.currentMonth")} placement="top">
          <Button
            onClick={() => {
              handleHoje();
            }}
            color="info"
            variant="contained"
            sx={{
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
            disabled={
              today.getMonth() + 1 === month && today.getFullYear() === year
            }
          >
            {t("events.calendar.today")}
          </Button>
        </Tooltip>
      </Grid>
      {isEventsDataLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center" }} mt={15}>
          <CircularProgress />
        </Box>
      ) : eventsError ? (
        <Grid my={3} container justifyContent="center" size={12} mt={15}>
          <ListItem sx={{ textAlign: "center" }}>
            <ListItemText
              primary={t("events.calendar.loadError")}
            ></ListItemText>
          </ListItem>
          <Button
            variant="outlined"
            color="info"
            sx={{
              borderColor: "divider",
              color: "text.primary",
              "&:hover": {
                bgcolor: "action.hover",
                borderColor: "info.main",
              },
            }}
            onClick={() => {
              props.resetFilters();
              refetch();
            }}
          >
            {t("events.calendar.refresh")}
          </Button>
        </Grid>
      ) : (
        <>
          <Card
            elevation={2}
            sx={{
              p: 3,
              bgcolor: "background.paper",
              color: "text.primary",
            }}
          >
            <Grid container>
              {Array.from({ length: 7 }, (_, index) =>
                new Date(2024, 0, index + 7)
                  .toLocaleDateString(dateLocale, { weekday: "short" })
                  .toLocaleUpperCase(dateLocale),
              ).map((day) => (
                <Grid
                  justifyContent={"center"}
                  container
                  key={day}
                  borderRadius={3}
                  sx={{
                    flex: 1,
                    bgcolor: "action.hover",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                  mx={0.5}
                  mb={5}
                >
                  <Box
                    sx={{
                      color: "text.secondary",
                      textAlign: "center",
                      py: 2,
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      letterSpacing: 1,
                    }}
                  >
                    {day}
                  </Box>
                </Grid>
              ))}
            </Grid>

            {Array.from({ length: cells.length / 7 }, (_, rowIdx) => (
              <Grid
                container
                key={rowIdx}
                sx={{
                  borderTop: rowIdx === 0 ? "none" : "1px solid",
                  borderColor: "divider",
                }}
              >
                {cells
                  .slice(rowIdx * 7, rowIdx * 7 + 7)
                  .map((day: any, colIdx: any) => {
                    const key = day ? getEventKey(year, month, day) : null;

                    const dayEvents = key
                      ? eventsData?.results.filter(
                          (event) => event.event_date === key,
                        ) || []
                      : [];
                    const todayCell = isToday(day);

                    return (
                      <Grid
                        container
                        key={`${rowIdx}|${colIdx}`}
                        onMouseEnter={() =>
                          day !== null && setHoveredDay(`${rowIdx}|${colIdx}`)
                        }
                        onMouseLeave={() => setHoveredDay(null)}
                        onClick={() => {
                          const formattedDay = day < 10 ? `0${day}` : day;
                          const formattedMonth =
                            month < 10 ? `0${month}` : month;
                          if (dayEvents.length <= 1) {
                            navigate(
                              `new_event/?date=${year}-${formattedMonth}-${formattedDay}`,
                            );
                          } else {
                            setClickedDay(day);
                            handleListModalOpen();
                          }
                        }}
                        sx={{
                          flex: 1,
                          minHeight: 125,
                          transition: "0.15s ease",
                          "&:hover": {
                            bgcolor: day === null ? undefined : "action.hover",
                            transform: day === null ? null : "scale(1.2)",
                            borderLeft: day === null ? null : "transparent",
                            cursor: day === null ? null : "pointer",
                            zIndex: 99,
                            borderRadius: day === null ? null : 4,
                          },
                          borderLeft: colIdx > 0 ? "1px solid" : "none",
                          borderColor: "divider",
                          bgcolor: todayCell
                            ? "action.selected"
                            : "transparent",
                          p: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: 0.5,
                        }}
                      >
                        {day && (
                          <>
                            <Grid
                              container
                              justifyContent={"space-between"}
                              alignItems={"center"}
                            >
                              <Box
                                sx={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: todayCell ? 800 : 400,
                                  fontSize: todayCell ? "1rem" : "0.86rem",
                                  bgcolor: todayCell
                                    ? "error.main"
                                    : "transparent",
                                  color: todayCell
                                    ? "error.contrastText"
                                    : "text.primary",
                                }}
                              >
                                {day}
                              </Box>
                              {/* Dot indicator for event type of the first event */}
                              {dayEvents.length > 0 &&
                                new Date(year, month - 1, day) >
                                  new Date(new Date().setHours(0, 0, 0, 0)) && (
                                  <Box
                                    mr={0.5}
                                    sx={{
                                      width: 10,
                                      height: 10,
                                      borderRadius: "50%",
                                      bgcolor: EncounterOptions.find(
                                        (item) =>
                                          item.value ===
                                          dayEvents[0].encounter_type,
                                      )?.color,
                                    }}
                                  />
                                )}
                            </Grid>

                            {/* Event chips */}
                            {(() => {
                              const visibleEvents = dayEvents.slice(0, 2);
                              const hiddenCount = dayEvents.length - 2;
                              const dayKey = `${year}-${month}-${day}`;
                              const isHovered = hoveredDay === dayKey;
                              return (
                                <>
                                  {visibleEvents.map((evt: any, i: any) => (
                                    <Chip
                                      key={i}
                                      label={evt.name}
                                      size="small"
                                      clickable
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setClickedDay(day);
                                        setClickedEventData(evt);
                                        handleModalOpen();
                                      }}
                                      sx={{
                                        bgcolor: EncounterOptions.find(
                                          (item) =>
                                            item.value === evt.encounter_type,
                                        )?.color,
                                        color: "#fff",
                                        fontWeight: 600,
                                        fontSize: "0.7rem",
                                        height: 22,
                                        textDecoration:
                                          new Date(year, month - 1, day) <
                                          new Date(
                                            new Date().setHours(0, 0, 0, 0),
                                          )
                                            ? "line-through"
                                            : "none",
                                        cursor: "pointer",
                                        "& .MuiChip-label": { px: 1 },
                                        "&:hover": { opacity: 0.95 },
                                      }}
                                    />
                                  ))}

                                  {hiddenCount > 0 && (
                                    <Chip
                                      label={
                                        hoveredDay === `${rowIdx}|${colIdx}`
                                          ? t("events.calendar.clickToSeeAll")
                                          : `+${hiddenCount}`
                                      }
                                      size="small"
                                      clickable
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setClickedDay(day);
                                        handleListModalOpen();
                                      }}
                                      sx={{
                                        bgcolor: "action.hover",
                                        color: "text.secondary",
                                        border: "1px solid",
                                        borderColor: "divider",
                                        fontWeight: 700,
                                        fontSize: "0.7rem",
                                        height: 22,
                                        cursor: "pointer",
                                        letterSpacing: isHovered ? 0 : "0.05em",
                                        transition: "all 0.2s ease",
                                        "& .MuiChip-label": { px: 1 },
                                        "&:hover": {
                                          bgcolor: "action.selected",
                                        },
                                      }}
                                    />
                                  )}
                                </>
                              );
                            })()}
                            {hoveredDay === `${rowIdx}|${colIdx}` &&
                            day !== null &&
                            dayEvents.length <= 1 ? (
                              <Chip
                                label={t("events.calendar.clickToAdd")}
                                size="small"
                                sx={{
                                  bgcolor: "action.hover",
                                  color: "text.secondary",
                                  border: "1px solid",
                                  borderColor: "divider",
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                  height: 22,
                                  cursor: "pointer",
                                  "& .MuiChip-label": { px: 1 },
                                }}
                              />
                            ) : null}
                          </>
                        )}
                      </Grid>
                    );
                  })}
              </Grid>
            ))}
          </Card>

          <Grid
            container
            spacing={3}
            rowSpacing={1}
            justifyContent={"center"}
            m={5}
            mb={0}
            mt={5}
            py={2}
            px={1}
            borderRadius={2}
            bgcolor={"background.paper"}
            color={"text.primary"}
            border="1px solid"
            borderColor="divider"
          >
            {EncounterOptions.map(({ color, value }) => (
              <Box
                key={value}
                sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
              >
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    bgcolor: color,
                  }}
                />
                <Typography variant="body2" fontWeight={500}>
                  {t(`events.types.${value}`)}
                </Typography>
              </Box>
            ))}
          </Grid>
        </>
      )}
      <EventCalendarInfo
        handleModalClose={handleModalClose}
        isModalOpen={isEventInfoModalOpen}
        eventData={clickedEventData}
      ></EventCalendarInfo>
      <MonthYearPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentMonth={month}
        currentYear={year}
        onConfirm={(m, y) => {
          setMonth(m);
          setYear(y);
        }}
      />
      <ListDayEventsModal
        date={getEventKey(year, month, Number(clickedDay))}
        handleModalClose={handleListModalClose}
        isModalOpen={listModalOpen}
        eventsData={eventsData?.results.filter(
          (event) =>
            event.event_date === getEventKey(year, month, Number(clickedDay)),
        )}
      ></ListDayEventsModal>
    </Grid>
  );
}

import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  Cell,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
} from "recharts";
import { stringToColor } from "../../dashboard/utils/avatarColor";
import {
  Grid,
  Card,
  CardHeader,
  Paper,
  CircularProgress,
  Typography,
  CardContent,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { adminHooks, eventsHooks } from "../../hooks";
import { HowToReg, Person } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

export default function ClubStats() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const { data: clubMembersData, isLoading: isClubMembersLoading } =
    adminHooks.useFetchClubMembersData();

  const { data: registrationsPerEventData } =
    eventsHooks.useRegistrationsPerEventData();

  const CustomTooltip = ({ active, payload }: any) => {
    const isVisible = active && payload && payload.length;
    return (
      <div
        className="custom-tooltip"
        style={{ visibility: isVisible ? "visible" : "hidden" }}
      >
        {isVisible && (
          <Paper elevation={1} sx={{ pl: 2, pr: 2, borderRadius: 2 }}>
            <p>{`${payload[0].payload.username} : ${payload[0].value}`}</p>
            {/* <p>Anything you want can be displayed here.</p> */}
          </Paper>
        )}
      </div>
    );
  };

  const BarChartCustomTooltip = ({ active, payload }: any) => {
    const isVisible = active && payload && payload.length;
    return (
      <div
        className="custom-tooltip"
        style={{ visibility: isVisible ? "visible" : "hidden" }}
      >
        {isVisible && (
          <Paper elevation={1} sx={{ pl: 2, pr: 2, borderRadius: 2 }}>
            <p>{t("home.enrolled", { count: payload[0].value })}</p>
            {/* <p>Anything you want can be displayed here.</p> */}
          </Paper>
        )}
      </div>
    );
  };

  const totals = clubMembersData?.reduce(
    (acc: any, user: any) => {
      acc.student += user.student_count || 0;
      acc.coach += user.coach_count || 0;
      acc.athlete += user.athlete_count || 0;
      return acc;
    },
    { student: 0, coach: 0, athlete: 0 },
  );

  return (
    <>
      {["student", "athlete", "coach"].map((item: string, index: any) => (
        <Grid
          key={index}
          size={{ xs: 12, sm: 12, md: 6, lg: 4 }}
          sx={{ minWidth: 0 }}
        >
          <Card sx={{ width: "100%", minWidth: 0 }}>
            <CardHeader
              sx={{
                p: { xs: 1.5, sm: 2 },
                "& .MuiCardHeader-content": { minWidth: 0 },
              }}
              title={
                <Grid
                  container
                  alignItems={"center"}
                  gap={{ xs: 1, sm: 2 }}
                  sx={{ minWidth: 0, flexWrap: "nowrap" }}
                >
                  <Grid
                    container
                    justifyContent={"center"}
                    alignItems={"center"}
                    color={"#fff"}
                    bgcolor={"#1976d2"}
                    sx={{
                      width: { xs: 36, sm: 40 },
                      height: { xs: 36, sm: 40 },
                      borderRadius: 1.5,
                      flexShrink: 0,
                    }}
                  >
                    <Person sx={{ fontSize: 18 }} />
                  </Grid>
                  <Typography
                    variant="h6"
                    fontWeight={"bold"}
                    sx={{
                      minWidth: 0,
                      fontSize: { xs: "1.05rem", sm: "1.25rem" },
                      lineHeight: 1.25,
                    }}
                  >
                    {item === "student"
                      ? t("home.studentsByClub")
                      : item === "athlete"
                        ? t("home.athletesByClub")
                        : t("home.coachesByClub")}
                  </Typography>
                </Grid>
              }
            ></CardHeader>
            <Grid sx={{ height: { xs: 280, sm: 320 }, minWidth: 0 }}>
              {isClubMembersLoading ? (
                <Grid
                  size={12}
                  height={"100%"}
                  container
                  justifyContent={"center"}
                  alignItems={"center"}
                >
                  <CircularProgress />
                </Grid>
              ) : totals[item] >= 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={CustomTooltip} />
                    {/* <Legend layout="vertical" align="right" verticalAlign="middle" /> */}
                    <Pie
                      dataKey={`${item}_count`}
                      data={clubMembersData}
                      cx="50%"
                      cy="50%"
                      outerRadius="72%"
                      // fill="#8884d8"
                      label
                    >
                      {clubMembersData?.map((entry: any, index: number) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={stringToColor(entry.username)}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Grid
                  size={12}
                  height={"100%"}
                  container
                  justifyContent={"center"}
                  alignItems={"center"}
                >
                  <Typography color="textDisabled">
                    {item === "student"
                      ? t("home.noEnrolledStudents")
                      : item === "athlete"
                        ? t("home.noEnrolledAthletes")
                        : t("home.noEnrolledCoaches")}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Card>
        </Grid>
      ))}
      <Grid size={12} width={"100%"} sx={{ minWidth: 0 }}>
        <Card sx={{ width: "100%", minWidth: 0 }}>
          <CardHeader
            sx={{
              p: { xs: 1.5, sm: 2 },
              "& .MuiCardHeader-content": { minWidth: 0 },
            }}
            title={
              <Grid
                container
                alignItems={"center"}
                gap={{ xs: 1, sm: 2 }}
                sx={{ minWidth: 0, flexWrap: "nowrap" }}
              >
                <Grid
                  container
                  justifyContent={"center"}
                  alignItems={"center"}
                  color={"#fff"}
                  bgcolor={"#004d1f"}
                  sx={{
                    width: { xs: 36, sm: 40 },
                    height: { xs: 36, sm: 40 },
                    borderRadius: 1.5,
                    flexShrink: 0,
                  }}
                >
                  <HowToReg sx={{ fontSize: 18 }} />
                </Grid>
                <Typography
                  variant="h6"
                  fontWeight={"bold"}
                  sx={{
                    minWidth: 0,
                    fontSize: { xs: "1.05rem", sm: "1.25rem" },
                    lineHeight: 1.25,
                  }}
                >
                  {t("home.registrationsByEvent")}
                </Typography>
              </Grid>
            }
          ></CardHeader>
          <CardContent
            sx={{
              width: "100%",
              minWidth: 0,
              px: { xs: 1.5, sm: 2 },
            }}
          >
            {registrationsPerEventData?.length === 0 ? (
              <Grid
                size={12}
                mb={3}
                height={"100%"}
                container
                justifyContent={"center"}
                alignItems={"center"}
                sx={{ px: 1, textAlign: "center" }}
              >
                <Typography color="textDisabled">
                  {t("home.noEventsWithRegistrations")}
                </Typography>
              </Grid>
            ) : (
              <ResponsiveContainer
                width="100%"
                height={isSmallScreen ? 340 : 400}
              >
                <BarChart
                  data={registrationsPerEventData}
                  margin={{ bottom: isSmallScreen ? 16 : 0 }}
                >
                  <Tooltip content={BarChartCustomTooltip} />
                  <CartesianGrid strokeDasharray="1 1" />
                  <XAxis
                    height={isSmallScreen ? 90 : 60}
                    angle={isSmallScreen ? -35 : 0}
                    textAnchor={isSmallScreen ? "end" : "middle"}
                    tick={{ fontSize: isSmallScreen ? 11 : 12 }}
                    interval="preserveStartEnd"
                    label={{
                      position: "insideBottom",
                      value: t("home.eventAxis"),
                      dy: isSmallScreen ? 28 : 0,
                    }}
                    dataKey="name"
                  />
                  <YAxis
                    allowDecimals={false}
                    label={{
                      position: "insideTopLeft",
                      value: t("home.registrationsAxis"),
                      angle: -90,
                      dy: isSmallScreen ? 170 : 210,
                    }}
                  />
                  {/* <Tooltip /> */}
                  <Bar dataKey="number_registrations" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </Grid>
    </>
  );
}

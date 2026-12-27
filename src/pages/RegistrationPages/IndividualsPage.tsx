import { useAuth } from "../../access/GlobalAuthProvider";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  Grid,
  Button,
  Box,
  CircularProgress,
  Typography,
  Paper,
  CardHeader,
  Badge,
} from "@mui/material";
import { Add, FileDownload, HowToReg, Visibility } from "@mui/icons-material";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import ConfirmDeleteModal from "../../components/Modals/ConfirmDeleteModal";
import MembersModal from "../../components/Modals/MembersModal";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import CategoriesReadOnlyModal from "../../components/Categories/CategoriesReadOnlyModal";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import DisciplineTabs from "../../components/General/DisciplineTabs";
import { getGraduationFromValue } from "../../config";
import { categoryLabel } from "../../utils/category";
import { formatDateTime, getFullDate } from "../../utils/utils";
import UnAuthorizedPage from "../ErrorPages/UnAuthorizedPage";
import { useSnackbar } from "notistack";
import { callNotiStack } from "../../utils/utils";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as RechartToolTip,
  Cell,
} from "recharts";
import { useTranslation } from "react-i18next";

export default function IndividualsPage() {
  const { t } = useTranslation();
  const { userRole } = useAuth();
  const { id: eventId } = useParams<{ id: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isCategoriesListModalOpen, setIsCategoriesListModalOpen] =
    useState<boolean>(false);
  const [currentDiscipline, setCurrentDiscipline] = useState<string>("");
  const [currentRegistrationType, setCurrentRegistrationType] =
    useState<string>("indiv");
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const navigate = useNavigate();
  const actions = useTableActions<{ id: string | number }>();
  const removeDirect = eventsHooks.useRemoveEventMember();
  const removeAthlete = disciplinesHooks.useDeleteDisciplineMember();
  const removeTeam = disciplinesHooks.useDeleteDisciplineTeam();
  // What the confirmation window is about to remove, if it is open
  const [removal, setRemoval] = useState<{
    from: "direct" | "athletes" | "teams";
    ids: string[];
    disciplineId?: number;
  } | null>(null);

  const handleCategoriesListModalClose = () => {
    setIsCategoriesListModalOpen(false);
  };

  const handleCategoriesListModalOpen = (disciplineName: string) => {
    setCurrentDiscipline(disciplineName);
    setIsCategoriesListModalOpen(true);
  };

  const { data: categoryStats } =
    eventsHooks.useRegistrationsPerEventPerCategoryData(eventId!, userRole);

  const chartData = categoryStats
    ?.filter((row: any) => {
      if (currentRegistrationType === "indiv") {
        return !row.is_team;
      } else {
        return row.is_team;
      }
    })
    .map((row: any) => ({
      name: row.discipline_name + " - " + row.category_name,
      number_registrations: row.count,
    }));

  const { data: singleEventData, isLoading: isSingleEventLoading } =
    eventsHooks.useFetchSingleEventData(eventId!);
  const { refetch: refetchMyRegistrationFile } =
    eventsHooks.useExportMyEventRegistrationFile(eventId!);

  const { data: disciplinesData, isLoading: isDisciplinesLoading } =
    disciplinesHooks.useFetchDisciplinesData(
      eventId!,
      false,
      false,
      Boolean(singleEventData?.has_any_team) &&
        ["main_admin", "superuser", "single_admin"].includes(userRole) === true
        ? undefined
        : false,
    );

  const state = singleEventData?.is_open
    ? t("events.card.registrationsOpen")
    : singleEventData?.is_retification
      ? t("events.card.rectificationPeriod")
      : t("events.card.registrationsClosed");

  const paymentColumns = [
    { key: "amount_due", label: t("registry.amountDue") },
    { key: "payment_status", label: t("registry.paymentStatus") },
  ];

  const currencyFormat = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  });

  // Both values are null when the user may not see this registration's payment
  const getPaymentCells = (registration: any) => ({
    amount_due:
      registration.amount_due === null ? (
        <Typography color="textDisabled">N/A</Typography>
      ) : (
        currencyFormat.format(Number(registration.amount_due))
      ),
    payment_status:
      registration.payment_status === null ? (
        <Typography color="textDisabled">N/A</Typography>
      ) : (
        t(`registry.paymentStatuses.${registration.payment_status}`)
      ),
  });

  const getIndividualColumnMapping = (isCoach?: boolean) => {
    // Base columns except the one that must be last
    const baseColumns = [{ key: "full_name", label: t("draw.columns.name") }];

    if (["main_admin", "single_admin", "superuser"].includes(userRole)) {
      baseColumns.push(
        { key: "age", label: t("draw.columns.age") },
        { key: "weight", label: t("draw.columns.weight") },
        { key: "graduation", label: t("draw.columns.rank") },
        { key: "id_number", label: t("registry.memberNumber") },
      );
    }

    // Conditionally add category
    if (
      disciplinesData?.results.length !== 0 &&
      (isCoach === undefined || isCoach === false)
    ) {
      baseColumns.push({ key: "category", label: t("draw.category") });
    }
    baseColumns.push({ key: "gender", label: t("draw.columns.gender") });
    if (["main_admin", "single_admin", "superuser"].includes(userRole)) {
      baseColumns.push({ key: "club", label: t("draw.columns.club") });
    }
    baseColumns.push(...paymentColumns);
    // Always add this one last
    baseColumns.push({ key: "added_at", label: t("registry.registeredAt") });

    return baseColumns;
  };

  const individualsColumnMaping = getIndividualColumnMapping();

  const getTeamsColumnMapping = () => {
    // Base columns except the one that must be last
    const baseColumns = [
      { key: "member1", label: t("draw.columns.athlete1") },
      { key: "member2", label: t("draw.columns.athlete2") },
      { key: "member3", label: t("draw.columns.athlete3") },
      { key: "category", label: t("draw.category") },
      { key: "gender", label: t("draw.columns.gender") },
      { key: "club", label: t("draw.columns.club") },
      ...paymentColumns,
      { key: "added_at", label: t("registry.registeredAt") },
    ];

    return baseColumns;
  };

  const teamsColumnMaping = getTeamsColumnMapping();

  const eventDate = singleEventData?.event_date;

  if (
    eventDate &&
    eventDate < getFullDate() &&
    !["main_admin", "single_admin"].includes(userRole)
  ) {
    return <UnAuthorizedPage />;
  }

  function generateDistinctColors(count: number) {
    return Array.from({ length: count }, (_, i) => {
      const hue = Math.round((360 / count) * i);
      const lightness = i % 2 === 0 ? 55 : 42;
      return `hsl(${hue}, 65%, ${lightness}%)`;
    });
  }

  const colors = generateDistinctColors(chartData?.length ?? 0);

  const CustomTooltip = ({ active, payload }: any) => {
    const isVisible = active && payload && payload.length;
    return (
      <div
        className="custom-tooltip"
        style={{ visibility: isVisible ? "visible" : "hidden" }}
      >
        {isVisible && (
          <Paper elevation={1} sx={{ py: 2, px: 3 }}>
            <Grid>
              <Typography>
                {t("registry.discipline", {
                  name: payload[0].payload.name.split(" - ")[0],
                })}
              </Typography>
              <Typography>
                {t("registry.category", {
                  name: payload[0].payload.name.split(" - ")[1],
                })}
              </Typography>
              <Typography fontWeight={"bold"}>
                {t("registry.count", { count: payload[0].value })}
              </Typography>
            </Grid>
          </Paper>
        )}
      </div>
    );
  };

  const canManage = ["main_admin", "superuser", "subed_club"].includes(
    userRole,
  );
  const hasRegisteredIndividuals =
    disciplinesData?.results.some(
      (discipline) => (discipline.individuals?.length ?? 0) > 0,
    ) ?? false;

  const viewMember = actions.view((person) =>
    navigate(`/members/${person.id}/?section=personal_info`),
  );
  const directActions = [
    viewMember,
    ...(canManage
      ? [
          actions.remove((person) =>
            setRemoval({ from: "direct", ids: [String(person.id)] }),
          ),
        ]
      : []),
  ];

  const askToRemoveAthletes = (
    disciplineId: number,
    athletes: { id: string | number }[],
  ) =>
    setRemoval({
      from: "athletes",
      ids: athletes.map((athlete) => String(athlete.id)),
      disciplineId,
    });

  const athleteActions = (disciplineId: number) => [
    actions.remove((athlete) =>
      askToRemoveAthletes(disciplineId, [athlete]),
    ),
  ];

  const teamActions = (disciplineId: number) => [
    actions.view((team) => navigate(`/teams/${team.id}/?event=${eventId}`)),
    ...(["main_admin", "subed_club"].includes(userRole)
      ? [
          actions.remove((team) =>
            setRemoval({
              from: "teams",
              ids: [String(team.id)],
              disciplineId,
            }),
          ),
        ]
      : []),
  ];

  const handleRemoveConfirmed = () => {
    removal?.ids.forEach((id) => {
      if (removal.from === "direct") {
        removeDirect.mutate({ eventId: eventId!, data: { member_id: id } });
      } else if (removal.from === "teams") {
        removeTeam.mutate({
          disciplineId: removal.disciplineId as any,
          data: { team_id: id },
        });
      } else {
        removeAthlete.mutate({
          disciplineId: removal.disciplineId as any,
          data: { member_id: id },
        });
      }
    });
  };

  const handleDownloadMyRegistrations = async () => {
    const { data, isError } = await refetchMyRegistrationFile();
    if (isError || !data) {
      callNotiStack(enqueueSnackbar, t("events.messages.error"), "error", 3000);
      return;
    }

    const url = globalThis.URL.createObjectURL(data.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lista_inscritos_evento_${eventId}_clube.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    globalThis.URL.revokeObjectURL(url);
    callNotiStack(enqueueSnackbar, t("events.card.downloadStarted"), "success");
  };

  return (
    <>
      <PageInfoCard
        description={
          <>
            {t("registry.intro")} <p></p> {t("registry.rules")} <p></p>
            {t("registry.help")}
          </>
        }
        title={t("registry.title", { name: singleEventData?.name })}
      ></PageInfoCard>
      <Grid
        spacing={3}
        container
        mb={2}
        mx={{ xs: 1, sm: 2, md: 4 }}
      >
        <Card>
          <CardContent
            sx={{
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              "&:last-child": {
                paddingBottom: 0,
              },
            }}
          >
            {isSingleEventLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress />
              </Box>
            ) : (
              <Typography
                variant="h6"
                p={2}
                sx={{
                  fontWeight: "bold",
                  color: singleEventData?.is_open
                    ? "green"
                    : singleEventData?.is_retification
                      ? "#ffc40c"
                      : "red",
                }}
              >
                {t("events.card.status", { status: state })}
              </Typography>
            )}
          </CardContent>
        </Card>
        {singleEventData?.is_open && (
          <Button
            variant="contained"
            color="success"
            onClick={() => setIsModalOpen(true)}
            startIcon={<Add />}
            sx={{
              minWidth: 112,
              minHeight: 88,
              borderRadius: 2,
              flexDirection: "column",
              gap: 1,
              "& .MuiButton-startIcon": { m: 0 },
            }}
          >
            {t("registry.register")}
          </Button>
        )}
        {userRole === "subed_club" && hasRegisteredIndividuals && (
          <Button
            variant="contained"
            color="success"
            onClick={handleDownloadMyRegistrations}
            startIcon={<FileDownload />}
            sx={{
              minWidth: 112,
              minHeight: 88,
              borderRadius: 2,
              flexDirection: "column",
              gap: 1,
              "& .MuiButton-startIcon": { m: 0 },
            }}
          >
            {t("registry.download")}
          </Button>
        )}
      </Grid>
      <Grid size={12} m={{ xs: 1, sm: 2, md: 4 }}>
        {isSingleEventLoading || isDisciplinesLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : disciplinesData?.results.length === 0 ? (
          <DataTable
            rows={((singleEventData?.individuals as any) ?? []).map((person: any) => ({
              ...person,
              added_at: formatDateTime(person.added_at, "both"),
              ...getPaymentCells(person),
            }))}
            columns={individualsColumnMaping}
            actions={directActions}
            onDeleteSelected={
              canManage
                ? (people) =>
                    setRemoval({
                      from: "direct",
                      ids: people.map((person) => String(person.id)),
                    })
                : undefined
            }
          />
        ) : (
          <>
            {["main_admin", "superuser", "single_admin"].includes(userRole) && (
              <Grid size={12} width="100%">
                <Card sx={{ mt: 5 }}>
                  <CardHeader
                    title={
                      <Grid container alignItems="center" gap={2}>
                        <Grid
                          container
                          justifyContent="center"
                          alignItems="center"
                          color="#fff"
                          bgcolor="#004d1f"
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 1.5,
                          }}
                        >
                          <HowToReg sx={{ fontSize: 18 }} />
                        </Grid>

                        <Typography variant="h6" fontWeight="bold">
                          {t("registry.byCategory")}
                        </Typography>
                      </Grid>
                    }
                  />

                  <CardContent sx={{ width: "100%", pt: 0 }}>
                    {singleEventData?.has_any_team && (
                      <Grid
                        size={12}
                        mb={2}
                        container
                        justifyContent={"center"}
                      >
                        <Box
                          height={50}
                          p={2}
                          gap={2}
                          bgcolor={"action.hover"}
                          borderRadius={12}
                          display={"flex"}
                          alignItems={"center"}
                          justifyContent={"space-evenly"}
                        >
                          <Button
                            sx={{ borderRadius: 10 }}
                            variant="contained"
                            color={
                              currentRegistrationType === "indiv"
                                ? "primary"
                                : "inherit"
                            }
                            onClick={() => {
                              setCurrentRegistrationType("indiv");
                            }}
                          >
                            {t("registry.individual")}
                          </Button>
                          <Button
                            sx={{ borderRadius: 10 }}
                            variant="contained"
                            color={
                              currentRegistrationType === "teams"
                                ? "primary"
                                : "inherit"
                            }
                            onClick={() => {
                              setCurrentRegistrationType("teams");
                            }}
                          >
                            {t("draw.teams")}
                          </Button>
                        </Box>
                      </Grid>
                    )}
                    <ResponsiveContainer width="100%" height={500}>
                      <BarChart
                        data={chartData}
                        margin={{ top: 5, right: 20, left: 20, bottom: 100 }}
                      >
                        <CartesianGrid strokeDasharray="1 1" />
                        <XAxis
                          dataKey="name"
                          interval={0}
                          tick={{ fontSize: 12 }}
                          angle={-45}
                          textAnchor="end"
                          height={70}
                          label={{
                            position: "insideBottom",
                            value: t("draw.category"),
                            dy: 100,
                          }}
                        />
                        <YAxis
                          allowDecimals={false}
                          label={{
                            position: "insideTopLeft",
                            value: t("registry.chartCount"),
                            angle: -90,
                            dy: 210,
                          }}
                        />
                        <RechartToolTip content={CustomTooltip} />
                        <Bar dataKey="number_registrations">
                          {chartData?.map((entry, i) => (
                            <Cell
                              key={entry.name}
                              fill={colors[i % colors.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            )}

            <DisciplineTabs disciplines={disciplinesData?.results ?? []}>
              {(discipline: any) => {
                const disciplineIndividuals = discipline?.individuals.map(
                  (personInfo: any) => {
                    const mergedFrom = personInfo.merged_from_category;
                    let category = personInfo.category && categoryLabel(personInfo.category);
                    if (category && mergedFrom) {
                      category = t("registry.mergedFrom", {
                        category,
                        from: categoryLabel(mergedFrom),
                      });
                    }

                    return {
                      id: personInfo.person.id,
                      full_name: personInfo.person.full_name,
                      age: personInfo.person.age,
                      weight: personInfo.person.weight ?? (
                        <Typography color="textDisabled">N/A</Typography>
                      ),
                      graduation: getGraduationFromValue(
                        Number(personInfo.person.graduation),
                      ) ?? <Typography color="textDisabled">N/A</Typography>,
                      id_number: personInfo.person.id_number ?? (
                        <Typography color="textDisabled">N/A</Typography>
                      ),
                      gender: t(`members.genders.${personInfo.person.gender}`, {
                        defaultValue: personInfo.person.gender,
                      }),
                      club: personInfo.person.club,
                      category: category ?? (
                        <Typography color="textDisabled">N/A</Typography>
                      ),
                      ...getPaymentCells(personInfo),
                      added_at: formatDateTime(personInfo.added_at, "both"),
                    };
                  },
                );

                const disciplineTeams = discipline?.teams.map(
                  (teamInfo: any) => ({
                    id: teamInfo.team.id,
                    member1:
                      teamInfo.team.athlete1 === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.athlete1.full_name
                      ),
                    member2:
                      teamInfo.team.athlete2 === null ? (
                        <Typography color="textDisabled">N/A</Typography>
                      ) : (
                        teamInfo.team.athlete2.full_name
                      ),
                    member3:
                      teamInfo.team.athlete3 === null ? (
                        <Typography color="textDisabled" align="center">
                          N/A
                        </Typography>
                      ) : teamInfo.team.athlete4 ? (
                        <Grid
                          container
                          justifyContent="center"
                          alignItems="center"
                        >
                          <Badge
                            badgeContent="+1"
                            color="secondary"
                            sx={{
                              "& .MuiBadge-badge": {
                                right: -18,
                                top: 2,
                              },
                            }}
                          >
                            <Typography>
                              {teamInfo.team.athlete3?.full_name}
                            </Typography>
                          </Badge>
                        </Grid>
                      ) : (
                        <Typography align="center">
                          {teamInfo.team.athlete3?.full_name}
                        </Typography>
                      ),
                    gender:
                      teamInfo.team.gender === "Masculino"
                        ? "M"
                        : teamInfo.team.gender === "Feminino"
                          ? "F"
                          : t("members.genders.Misto"),
                    category: teamInfo.team.category.name,
                    club: teamInfo.team.club,
                    ...getPaymentCells(teamInfo),
                    added_at: formatDateTime(teamInfo.added_at, "both"),
                  }),
                );

                return (
                  <Box>
                    <Grid
                      size={12}
                      container
                      alignItems="center"
                      justifyContent="flex-end"
                      mb={2}
                    >
                      {singleEventData?.has_categories && (
                        <Button
                          size="small"
                          startIcon={<Visibility />}
                          variant="contained"
                          onClick={() =>
                            handleCategoriesListModalOpen(discipline.name)
                          }
                        >
                          {t("registry.categories")}
                        </Button>
                      )}
                    </Grid>

                    {disciplineIndividuals.length === 0 &&
                    disciplineTeams.length !== 0 ? (
                      <DataTable
                        rows={disciplineTeams}
                        columns={teamsColumnMaping}
                        actions={teamActions(discipline.id)}
                        onDeleteSelected={(teams) =>
                          setRemoval({
                            from: "teams",
                            ids: teams.map((team: any) => String(team.id)),
                            disciplineId: discipline.id,
                          })
                        }
                      />
                    ) : (
                      <DataTable
                        rows={disciplineIndividuals}
                        columns={individualsColumnMaping}
                        actions={athleteActions(discipline.id)}
                        onDeleteSelected={(athletes) =>
                          askToRemoveAthletes(discipline.id, athletes)
                        }
                      />
                    )}
                  </Box>
                );
              }}
            </DisciplineTabs>
          </>
        )}
      </Grid>
      <MembersModal
        isModalOpen={isModalOpen}
        handleModalClose={handleModalClose}
        eventData={singleEventData}
        disciplinesData={disciplinesData}
      ></MembersModal>
      <ConfirmDeleteModal
        isOpen={removal !== null}
        title={t(
          removal?.from === "teams"
            ? "deleteModal.titles.teams"
            : "deleteModal.titles.registrations",
        )}
        message={t(
          removal?.from === "teams"
            ? "deleteModal.confirmations.teams.selected"
            : "deleteModal.confirmations.registrations.selected",
        )}
        onConfirm={handleRemoveConfirmed}
        onClose={() => setRemoval(null)}
      ></ConfirmDeleteModal>
      {currentDiscipline === "" ? null : (
        <CategoriesReadOnlyModal
          currentDisicpline={currentDiscipline}
          disciplineData={disciplinesData?.results.filter(
            (disicpline: any) => disicpline.name === currentDiscipline,
          )}
          handleModalClose={handleCategoriesListModalClose}
          isModalOpen={isCategoriesListModalOpen}
        ></CategoriesReadOnlyModal>
      )}
    </>
  );
}

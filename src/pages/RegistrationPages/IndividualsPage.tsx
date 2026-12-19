import { useState } from "react";
import { useParams } from "react-router-dom";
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
import AllUseTable from "../../components/Table/AllUseTable";
import MembersModal from "../../components/Modals/MembersModal";
import { disciplinesHooks, eventsHooks } from "../../hooks";
import CategoriesReadOnlyModal from "../../components/Categories/CategoriesReadOnlyModal";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { getGraduationFromValue } from "../../config";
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

export default function IndividualsPage(props: Readonly<{ userRole: string }>) {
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

  const handleCategoriesListModalClose = () => {
    setIsCategoriesListModalOpen(false);
  };

  const handleCategoriesListModalOpen = (disciplineName: string) => {
    setCurrentDiscipline(disciplineName);
    setIsCategoriesListModalOpen(true);
  };

  const { data: categoryStats } =
    eventsHooks.useRegistrationsPerEventPerCategoryData(
      eventId!,
      props.userRole,
    );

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
        ["main_admin", "superuser", "single_admin"].includes(props.userRole) ===
          true
        ? undefined
        : false,
    );

  const state = singleEventData?.is_open
    ? "Inscrições abertas"
    : singleEventData?.is_retification
      ? "Período de retificações"
      : "Inscrições Encerradas";

  const getIndividualColumnMapping = (isCoach?: boolean) => {
    // Base columns except the one that must be last
    const baseColumns = [{ key: "full_name", label: "Nome" }];

    if (["main_admin", "single_admin", "superuser"].includes(props.userRole)) {
      baseColumns.push(
        { key: "age", label: "Idade" },
        { key: "weight", label: "Peso" },
        { key: "graduation", label: "Graduação" },
        { key: "id_number", label: "Nº Membro" },
      );
    }

    // Conditionally add category
    if (
      disciplinesData?.results.length !== 0 &&
      (isCoach === undefined || isCoach === false)
    ) {
      baseColumns.push({ key: "category", label: "Escalão" });
    }
    baseColumns.push({ key: "gender", label: "Género" });
    if (["main_admin", "single_admin", "superuser"].includes(props.userRole)) {
      baseColumns.push({ key: "club", label: "Clube" });
    }
    // Always add this one last
    baseColumns.push({ key: "added_at", label: "Data Inscrição" });

    return baseColumns;
  };

  const individualsColumnMaping = getIndividualColumnMapping();

  const getTeamsColumnMapping = () => {
    // Base columns except the one that must be last
    const baseColumns = [
      { key: "member1", label: "Atleta 1" },
      { key: "member2", label: "Atleta 2" },
      { key: "member3", label: "Atleta 3" },
      { key: "category", label: "Escalão" },
      { key: "gender", label: "Género" },
      { key: "club", label: "Clube" },
      { key: "added_at", label: "Data Inscrição" },
    ];

    return baseColumns;
  };

  const teamsColumnMaping = getTeamsColumnMapping();

  const eventDate = singleEventData?.event_date;

  if (
    eventDate &&
    eventDate < getFullDate() &&
    !["main_admin", "single_admin"].includes(props.userRole)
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
                Modalidade: {payload[0].payload.name.split(" - ")[0]}
              </Typography>
              <Typography>
                Escalão: {payload[0].payload.name.split(" - ")[1]}
              </Typography>
              <Typography
                fontWeight={"bold"}
              >{`Número de inscritos: ${payload[0].value}`}</Typography>
            </Grid>
          </Paper>
        )}
      </div>
    );
  };

  const canManage = ["main_admin", "superuser", "subed_club"].includes(
    props.userRole,
  );
  const hasRegisteredIndividuals =
    disciplinesData?.results.some(
      (discipline) => (discipline.individuals?.length ?? 0) > 0,
    ) ?? false;

  const handleDownloadMyRegistrations = async () => {
    const { data, isError } = await refetchMyRegistrationFile();
    if (isError || !data) {
      callNotiStack(
        enqueueSnackbar,
        "Ocorreu um erro! Tente novamente.",
        "error",
        3000,
      );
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
    callNotiStack(
      enqueueSnackbar,
      "Download de inscrições iniciado! Verifique a sua pasta de Transferências.",
      "success",
    );
  };

  return (
    <>
      <PageInfoCard
        description={
          <>
            Aqui poderá consultar todos os Membros que estão inscritos para a
            prova que selecionou. <p></p> Tal como presente nas regras, no
            período de retificações apenas pode eliminar inscrições, e quando as
            inscrições estiverem fechadas não podem ser efetuadas operações,
            apenas ser visualizadas as inscrições. <p></p>
            Ao clicar em "Selecionar Atleta", apenas irão aparecer aqueles que
            estejam marcados como "Competidores". Se Membro não constar na
            lista, por favor verifique na página de perfil desse Membro se o
            campo "É Competidor" está selecionado. Caso não possua uma
            subscrição, contacte um administrador de imediato.
          </>
        }
        title={`Inscritos em ${singleEventData?.name}`}
      ></PageInfoCard>
      <Grid spacing={3} container mx={{ xs: 1, sm: 2, md: 4 }}>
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
                Estado: {state}
              </Typography>
            )}
          </CardContent>
        </Card>
        {singleEventData?.is_open && hasRegisteredIndividuals && (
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
            Inscrever
          </Button>
        )}
        {props.userRole === "subed_club" && hasRegisteredIndividuals && (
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
            Descarregar Inscrições
          </Button>
        )}
      </Grid>
      <Grid size={12} m={{ xs: 1, sm: 2, md: 4 }}>
        {isSingleEventLoading || isDisciplinesLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : disciplinesData?.results.length === 0 ? (
          <AllUseTable
            type="Individuais"
            data={singleEventData?.individuals}
            count={singleEventData?.individuals.length ?? 0}
            columnsHeaders={individualsColumnMaping}
            actions
            selection={canManage}
            deletable={canManage}
            userRole={props.userRole}
          />
        ) : (
          <>
            {["main_admin", "superuser", "single_admin"].includes(
              props.userRole,
            ) && (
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
                          Inscrições por Escalão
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
                            Individual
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
                            Equipas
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
                            value: "Escalão",
                            dy: 100,
                          }}
                        />
                        <YAxis
                          allowDecimals={false}
                          label={{
                            position: "insideTopLeft",
                            value: "Nº Inscrições",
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

            {disciplinesData?.results.map((discipline: any, index: any) => {
              const disciplineIndividuals = discipline?.individuals.map(
                (personInfo: any) => {
                  const category =
                    personInfo.category === null
                      ? "N/A"
                      : personInfo.category.min_weight === null &&
                          personInfo.category.max_weight === null
                        ? personInfo.category.name
                        : personInfo.category.min_weight !== null &&
                            personInfo.category.max_weight === null
                          ? `${personInfo.category.name} +${personInfo.category.min_weight}Kg`
                          : `${personInfo.category.name} -${personInfo.category.max_weight}Kg`;

                  return {
                    id: personInfo.person.id,
                    row_key: personInfo.id,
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
                    gender: personInfo.person.gender,
                    club: personInfo.person.club,
                    category: personInfo.is_merge_source ? (
                      `${category} (Fundido)`
                    ) : personInfo.category === null ? (
                      <Typography color="textDisabled">N/A</Typography>
                    ) : (
                      category
                    ),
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
                        : "Misto",
                  category: teamInfo.team.category.name,
                  club: teamInfo.team.club,
                  added_at: formatDateTime(teamInfo.added_at, "both"),
                }),
              );

              return (
                <Grid key={index}>
                  <Grid
                    size={12}
                    mt={3}
                    container
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Typography my={2} variant="h5" fontWeight="bold">
                      {discipline.name}
                    </Typography>

                    <Grid container spacing={2}>
                      {singleEventData?.has_categories && (
                        <Button
                          size="small"
                          startIcon={<Visibility />}
                          variant="contained"
                          onClick={() =>
                            handleCategoriesListModalOpen(discipline.name)
                          }
                        >
                          Escalões
                        </Button>
                      )}
                    </Grid>
                  </Grid>

                  {disciplineIndividuals.length !== 0 ? (
                    <AllUseTable
                      count={discipline.individuals.length}
                      type="Modalidades"
                      discipline={discipline.id}
                      data={disciplineIndividuals}
                      columnsHeaders={individualsColumnMaping}
                      actions
                      selection
                      deletable
                      notWatchable
                      userRole={props.userRole}
                    />
                  ) : disciplineTeams.length !== 0 ? (
                    <AllUseTable
                      count={discipline.teams.length}
                      type="Equipas"
                      discipline={discipline.id}
                      data={disciplineTeams}
                      columnsHeaders={teamsColumnMaping}
                      actions
                      selection
                      deletable
                      userRole={props.userRole}
                    />
                  ) : (
                    <AllUseTable
                      count={0}
                      type="Modalidades"
                      discipline={discipline.id}
                      data={[]}
                      columnsHeaders={teamsColumnMaping}
                      actions
                      selection
                      deletable
                      userRole={props.userRole}
                    />
                  )}
                </Grid>
              );
            })}
          </>
        )}
      </Grid>
      <MembersModal
        isModalOpen={isModalOpen}
        handleModalClose={handleModalClose}
        eventData={singleEventData}
        disciplinesData={disciplinesData}
      ></MembersModal>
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

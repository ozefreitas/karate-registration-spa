import { useParams, useSearchParams } from "react-router-dom";
import { drawsHooks } from "../../hooks";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import {
  AccountTree,
  ArrowBackIos,
  ArrowForwardIos,
  Clear,
  East,
  FileDownload,
  FormatListNumbered,
  LiveTv,
  Merge,
  Settings,
  SettingsBackupRestore,
  Sports,
  SportsScore,
  ViewAgenda,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import FormCard from "../../dashboard/FormCard";
import { Controller, useForm } from "react-hook-form";
import { Fragment, useEffect, useRef, useState } from "react";
import MatchInfoModal from "../../components/DrawModals/MatchInfoModal";
import SingleContenderCard from "../../components/DynamicView/SingleContenderCard";
import SingleTeamContenderCard from "../../components/DynamicView/SingleTeamContenderCard";
import { RoundsOptions } from "../../config";
import SectionHeader from "../../components/Header/SectionHeader";
import { useQueryClient } from "@tanstack/react-query";
import ScoringEntryInfoModal from "../../components/DrawModals/ScoringEntryInfoModal";
import { callNotiStack } from "../../utils/utils";
import { useSnackbar } from "notistack";
import MergeBracketModal from "../../components/DrawModals/MergeBracketModal";
import ReGenBracketDrawModal from "../../components/DrawModals/ReGenBracketDrawModal";
import GroupsListing from "./GroupsListing";
import MatchCard from "../../components/DynamicView/MatchCard";
import BracketRegistrationsModal from "../../components/DrawModals/BracketRegistrationsModal";

export default function DynamicViewPage(props: Readonly<{ userRole: string }>) {
  const [tab, setTab] = useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
    changeTab(String(newValue));
  };

  const queryClient = useQueryClient();
  useEffect(() => {
    const channel = new BroadcastChannel("match_updates");

    channel.onmessage = (event) => {
      if (event.data.type === "MATCH_UPDATED") {
        queryClient.invalidateQueries({ queryKey: ["brackets"] });
        queryClient.invalidateQueries({ queryKey: ["event-matches"] });
      }
    };

    return () => channel.close();
  }, []);

  const { id: eventId } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [isMatchInfoModalOpen, setIsMatchInfoModalOpen] =
    useState<boolean>(false);
  const [isScoringEntryInfoModalOpen, setIsScoringEntryInfoModalOpen] =
    useState<boolean>(false);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState<boolean>(false);
  const [isReGenModalOpen, setIsReGenModalOpen] = useState<boolean>(false);
  const [isRegistrationsModalOpen, setIsRegistrationsModalOpen] =
    useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isTeam, setIsTeam] = useState<boolean>(false);
  const [selectedForInfo, setSelectedForInfo] = useState<number | undefined>(
    undefined,
  );
  const [searchParams, setSearchParams] = useSearchParams();

  const paramBracket = searchParams.get("bracket") ?? "";
  const paramTab = searchParams.get("tab") ?? "";

  const changeBracket = (bracket: string) => {
    setSearchParams((prev) => {
      prev.set("bracket", bracket);
      return prev;
    });
  };

  const changeTab = (tab: string) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  const {
    control: eventMetadataControl,
    setValue,
    setError,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      bracket: "",
    },
  });

  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);

    if (paramBracket === "" && watch("bracket") === "") {
      newParams.delete("bracket");
      setSearchParams(newParams);
    } else {
      setValue("bracket", String(paramBracket));
    }
    if (paramTab === "") {
      newParams.delete("tab");
      setSearchParams(newParams);
    } else {
      setTab(Number(paramTab));
    }
  }, [paramBracket, paramTab]);

  const handleModalOpen = (matchId: number, isEdit: boolean) => {
    setSelectedForInfo(matchId);
    setIsEditMode(isEdit);
    setIsMatchInfoModalOpen(true);
  };

  const handleModalClose = () => {
    setIsMatchInfoModalOpen(false);
  };

  const handleScoringModalOpen = (
    scoringEntryId: number,
    isEdit: boolean,
    isTeam: boolean,
  ) => {
    setSelectedForInfo(scoringEntryId);
    setIsEditMode(isEdit);
    setIsTeam(isTeam);
    setIsScoringEntryInfoModalOpen(true);
  };

  const handleScoringModalClose = () => {
    setIsScoringEntryInfoModalOpen(false);
  };

  const { data: bracketsData } = drawsHooks.useBracketsData(eventId!);
  const selectedBracket = bracketsData?.find(
    (item) => watch("bracket") === String(item.id),
  );
  const isClubUser = ["free_club", "subed_club"].includes(props.userRole);
  const isPrivateBracketForClub =
    (isClubUser || props.userRole === undefined) &&
    selectedBracket?.public === false;
  const visibleBracketId =
    isClubUser && selectedBracket?.public !== true ? "" : watch("bracket");
  const {
    data: matchesData,
    isLoading: isMatchesLoading,
    error: matchesError,
    refetch: matchesRefetch,
  } = drawsHooks.useEventMatchesData(visibleBracketId, eventId!);

  const isLiga =
    bracketsData?.find((item) => watch("bracket") === String(item.id))
      ?.draw_type === "Liga";

  const {
    data: scoringEntriesData,
    isLoading: isScoringEntriesLoading,
    error: scoringEntriesError,
    refetch: scoringEntriesRefetch,
  } = drawsHooks.useEventScoringEntriesData(
    visibleBracketId,
    eventId!,
    !isLiga,
  );

  const rounds = [...new Set(matchesData?.map((m) => m.round_number))].sort(
    (a, b) => b - a,
  );

  const has_finals = scoringEntriesData?.length !== 0;

  const endBracket = drawsHooks.useOfficializeBracket();
  const patchBracketPublic = drawsHooks.usePatchBracketPublic();

  const patchOngoingMatch = drawsHooks.usePatchMatch(props.userRole);
  const patchOngoingScoringEntry = drawsHooks.usePatchScoringEntry(
    props.userRole,
  );

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = gridRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 25);
    setCanScrollRight(el.scrollLeft + 45 + el.clientWidth < el.scrollWidth - 1);
  };

  const isKata = bracketsData
    ?.find((item) => watch("bracket") === String(item.id))
    ?.name.includes("Kata");

  const { refetch: refetchBracketDrawFile } =
    drawsHooks.useExportBracketDrawFile(watch("bracket"));

  const handleDownloadRegistrationsFile = async () => {
    const { data } = await refetchBracketDrawFile();
    if (data) {
      const url = globalThis.URL.createObjectURL(data.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Draw ${bracketsData?.find((item) => String(item.id) === watch("bracket"))?.name}.xlsx`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      globalThis.URL.revokeObjectURL(url);
      callNotiStack(
        enqueueSnackbar,
        "Download do sorteio iniciado! Verifique a sua pasta de Transferências.",
        "success",
      );
    } else {
      callNotiStack(
        enqueueSnackbar,
        "Ocorreu um erro! Tente novamente.",
        "error",
        3000,
      );
    }
  };

  const handleMergeModalOpen = () => {
    setIsMergeModalOpen(true);
  };

  const handleMergeModalClose = () => {
    setIsMergeModalOpen(false);
  };

  const handleReGenModalOpen = () => {
    setIsReGenModalOpen(true);
  };

  const handleReGenModalClose = () => {
    setIsReGenModalOpen(false);
  };

  return (
    <>
      <PageInfoCard
        description="Aqui pode visualizar as partidas a decorrer do sorteio para esta prova."
        title="Vista Dinâmica"
      ></PageInfoCard>
      <FormCard
        title="Selecionar Escalão"
        subheader="Selecione o Escalão para visualizar o Sorteio"
      >
        <Grid p={2} size={12}>
          <Controller
            name="bracket"
            control={eventMetadataControl}
            render={({ field }) => (
              <TextField
                sx={{
                  "& .MuiSelect-icon": {
                    left: "auto",
                    right: 40,
                  },
                }}
                color="warning"
                variant={"outlined"}
                label="Escalão"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          disabled={watch("bracket") === ""}
                          onClick={() => setValue("bracket", "")}
                          edge="end"
                          aria-label="remove bracket selection"
                        >
                          <Clear
                            color={
                              watch("bracket") === "" ? "disabled" : "error"
                            }
                          ></Clear>
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                fullWidth
                select
                required
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  clearErrors("bracket");
                  changeBracket(e.target.value);
                }}
                error={!!errors.bracket}
                helperText={errors.bracket?.message}
              >
                {bracketsData?.length === 0 ? (
                  <MenuItem disabled>Sem opções disponíveis.</MenuItem>
                ) : (
                  <MenuItem sx={{ color: "lightgrey" }} value="">
                    -- Selecionar --
                  </MenuItem>
                )}
                {bracketsData?.map((item) => (
                  <MenuItem key={item.id} value={String(item.id)}>
                    <Grid p={1} container spacing={1} alignItems={"center"}>
                      <Typography mr={1}>{item.name}</Typography>
                      <Chip
                        color="secondary"
                        size="small"
                        label={`Tipo de Sorteio: ${item.draw_type}`}
                        variant="outlined"
                      ></Chip>
                      {item.is_team && (
                        <Chip
                          color="info"
                          size="small"
                          variant="outlined"
                          label="Equipas"
                        ></Chip>
                      )}
                      {item.has_only_scoring_rounds && (
                        <Chip
                          color="warning"
                          size="small"
                          variant="outlined"
                          label="Final Direta"
                        ></Chip>
                      )}
                      {item.officialized_at === null ? null : (
                        <Chip
                          size="small"
                          variant="outlined"
                          color="success"
                          label="Realizado"
                        ></Chip>
                      )}
                      {!item.public && (
                        <Chip
                          size="small"
                          variant="outlined"
                          color="error"
                          label="Privado"
                        ></Chip>
                      )}
                    </Grid>
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        {[undefined, "subed_club", "free_club"].includes(
          props.userRole,
        ) ? null : (
          <Grid
            size={12}
            container
            justifyContent={"flex-end"}
            m={2}
            spacing={1}
          >
            {["superuser", "main_admin"].includes(props.userRole) ? (
              <>
                <Button
                  startIcon={<SettingsBackupRestore> </SettingsBackupRestore>}
                  variant="contained"
                  color="warning"
                  size="small"
                  disabled={watch("bracket") === ""}
                  onClick={() => {
                    handleReGenModalOpen();
                  }}
                >
                  Regenerar Escalão
                </Button>
                <Button
                  startIcon={<Merge> </Merge>}
                  variant="contained"
                  size="small"
                  color="secondary"
                  disabled={watch("bracket") === ""}
                  onClick={() => {
                    handleMergeModalOpen();
                  }}
                >
                  Fundir com outro Escalão
                </Button>
              </>
            ) : null}
            {["main_admin", "single_admin", "superuser"].includes(
              props.userRole,
            ) && (
              <Button
                startIcon={
                  selectedBracket?.public ? <VisibilityOff /> : <Visibility />
                }
                variant="contained"
                size="small"
                color={selectedBracket?.public ? "error" : "success"}
                disabled={!selectedBracket || patchBracketPublic.isPending}
                onClick={() => {
                  if (!selectedBracket) return;
                  patchBracketPublic.mutate({
                    bracketId: selectedBracket.id,
                    isPublic: !selectedBracket.public,
                  });
                }}
              >
                {patchBracketPublic.isPending
                  ? "A atualizar..."
                  : selectedBracket?.public
                    ? "Tornar privado"
                    : "Tornar público"}
              </Button>
            )}
            <Button
              startIcon={<FileDownload> </FileDownload>}
              variant="contained"
              size="small"
              color="success"
              disabled={watch("bracket") === ""}
              onClick={handleDownloadRegistrationsFile}
            >
              Exportar Escalão
            </Button>
            <Button
              startIcon={<ViewAgenda> </ViewAgenda>}
              variant="contained"
              size="small"
              color="info"
              disabled={watch("bracket") === "" || !selectedBracket}
              onClick={() => setIsRegistrationsModalOpen(true)}
            >
              Ver inscritos
            </Button>
            <Button
              startIcon={<SportsScore> </SportsScore>}
              variant="contained"
              size="small"
              disabled={watch("bracket") === ""}
              onClick={() => {
                endBracket.mutate({
                  bracketId: Number(watch("bracket")),
                  data: {},
                });
              }}
            >
              Concluir Escalão
            </Button>
          </Grid>
        )}
      </FormCard>

      {watch("bracket") === "" ? (
        <Card
          variant="outlined"
          sx={{ borderColor: "divider", borderRadius: 3, m: 4 }}
        >
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              py: 4,
            }}
          >
            <Typography color="textDisabled">
              Comece por selecionar um Escalão no campo de cima.
            </Typography>
          </CardContent>
        </Card>
      ) : isPrivateBracketForClub ? (
        <Card
          variant="outlined"
          sx={{ borderColor: "divider", borderRadius: 3, m: 4 }}
        >
          <CardContent sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">
              Este escalão está restrito e as partidas não estão disponíveis de
              momento.
            </Typography>
          </CardContent>
        </Card>
      ) : isLiga ? (
        isMatchesLoading ? (
          <Grid mt={5} container size={12} justifyContent={"center"}>
            <CircularProgress />
          </Grid>
        ) : matchesError ? (
          <Grid
            my={3}
            container
            justifyContent="center"
            direction="column"
            size={12}
          >
            <Typography variant="body2" color="textDisabled">
              Ocorreu um erro ao encontrar as Partidas disponíveis para o
              Escalão selecionado, tente mais tarde ou contacte um
              administrador.
            </Typography>
            <Button onClick={() => matchesRefetch()}>Refrescar</Button>
          </Grid>
        ) : (
          <GroupsListing
            matches={matchesData?.map((match) => ({
              ...match,
              group: match.group ?? null,
              group_number:
                match.group_number == null ? null : Number(match.group_number),
              contender_1: match.contender_1 ?? null,
              contender_2: match.contender_2 ?? null,
              contender_1_dorsal: match.contender_1_dorsal ?? null,
              contender_2_dorsal: match.contender_2_dorsal ?? null,
            }))}
            canEdit={
              !["subed_club", "free_club", undefined].includes(props.userRole)
            }
            onOpenMatch={handleModalOpen}
            userRole={props.userRole}
          />
        )
      ) : isMatchesLoading || isScoringEntriesLoading ? (
        <Grid mt={5} container size={12} justifyContent={"center"}>
          <CircularProgress />
        </Grid>
      ) : matchesError || scoringEntriesError ? (
        <Grid
          my={3}
          container
          justifyContent="center"
          direction="column"
          size={12}
        >
          <Typography variant="body2" color="textDisabled">
            Ocorreu um erro ao encontrar as Partidas disponíveis para o Escalão
            selecionado, tente mais tarde ou contacte um administrador.
          </Typography>
          <Button onClick={() => matchesRefetch()}>Refrescar</Button>
        </Grid>
      ) : rounds.length === 0 && !has_finals ? null : (
        <Grid>
          <Tabs
            sx={{
              m: 6,
              "& .MuiTab-root": { color: "#e81c24" },
              "& .Mui-selected": { color: "#e81c24" },
              "& .MuiTabs-indicator": { backgroundColor: "#e81c24" },
              "& .MuiTab-fullWidth	": { color: "#e81c24" },
              color: "#e81c24",
              borderBottom: "1px solid lightgrey",
            }}
            variant="fullWidth"
            value={tab}
            onChange={handleChange}
            textColor="inherit"
            aria-label="tabs for different parts of the draw"
          >
            <Tab
              icon={<AccountTree />}
              label="Eliminatórias"
              sx={{ fontSize: 13 }}
            />
            <Tab
              icon={<FormatListNumbered />}
              label="Finais"
              sx={{ fontSize: 13 }}
            />
          </Tabs>
          <Card sx={{ m: 6 }}>
            {rounds.length !== 0 && tab === 0 && matchesData?.length !== 0 ? (
              <Grid
                ref={gridRef}
                overflow={"auto"}
                onScroll={handleScroll}
                m={2}
                px={6}
                py={3}
                sx={{
                  maskImage:
                    "linear-gradient(to left, transparent 0%, black 5%, black 95%, transparent 100%)",
                  "&::-webkit-scrollbar": {
                    height: 5,
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#f1f1f1",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#888",
                    borderRadius: 10,
                  },
                }}
              >
                <Box sx={{ width: "80%", position: "absolute" }}>
                  <Box
                    onClick={() =>
                      gridRef.current?.scrollBy({
                        left: -300,
                        behavior: "smooth",
                      })
                    }
                    sx={{
                      position: "fixed",
                      left: 200,
                      top: 300,
                      zIndex: 1,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      background: (theme) =>
                        `linear-gradient(to right, ${alpha(theme.palette.background.paper, 0.45)} 45%, transparent 100%)`,
                    }}
                  >
                    {canScrollLeft && (
                      <Box
                        sx={{
                          position: "absolute",
                          zIndex: 1,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          bgcolor: (theme) =>
                            alpha(theme.palette.background.paper, 0.16),
                          backdropFilter: "blur(5px)",
                          WebkitBackdropFilter: "blur(5px)",
                          boxShadow:
                            "0 4px 12px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
                          transition: "0.2s",
                          "&:hover": {
                            bgcolor: (theme) =>
                              alpha(theme.palette.background.paper, 0.25),
                            boxShadow:
                              "0 6px 16px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <ArrowBackIos
                          fontSize="small"
                          sx={{ color: "text.secondary", ml: 0.8 }}
                        />
                      </Box>
                    )}
                  </Box>

                  <Box
                    onClick={() =>
                      gridRef.current?.scrollBy({
                        left: 300,
                        behavior: "smooth",
                      })
                    }
                    sx={{
                      position: "fixed",
                      top: 300,
                      right: 150,
                      zIndex: 1,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      background: (theme) =>
                        `linear-gradient(to left, ${alpha(theme.palette.background.paper, 0.45)} 45%, transparent 100%)`,
                    }}
                  >
                    {canScrollRight && (
                      <Box
                        sx={{
                          position: "absolute",
                          zIndex: 1,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          bgcolor: (theme) =>
                            alpha(theme.palette.background.paper, 0.16),
                          backdropFilter: "blur(5px)",
                          WebkitBackdropFilter: "blur(5px)",
                          boxShadow:
                            "0 4px 12px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
                          transition: "0.2s",
                          "&:hover": {
                            bgcolor: (theme) =>
                              alpha(theme.palette.background.paper, 0.25),
                            boxShadow:
                              "0 6px 16px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <ArrowForwardIos
                          fontSize="small"
                          sx={{ color: "text.secondary" }}
                        />
                      </Box>
                    )}
                  </Box>
                </Box>

                <Grid
                  container
                  alignItems={"center"}
                  size={12}
                  spacing={5}
                  width={"fit-content"}
                  wrap="nowrap"
                >
                  {rounds.map((roundNumber, index: number) => (
                    <Fragment key={index}>
                      <Grid container pb={5} sx={{ minWidth: 350 }}>
                        <Grid
                          size={12}
                          sx={{ minWidth: 200 }}
                          container
                          spacing={5}
                          direction={"column"}
                        >
                          <Grid px={2} container alignItems={"center"}>
                            <SectionHeader
                              title={
                                RoundsOptions.find(
                                  (item) => Number(item.value) === roundNumber,
                                )?.label!
                              }
                              icon={<Sports sx={{ fontSize: 22 }} />}
                            ></SectionHeader>
                          </Grid>
                          {matchesData
                            ?.filter(
                              (item) => item.round_number === roundNumber,
                            )
                            .map((match, index: number) => {
                              const is2WinnerTeam = isKata
                                ? match.team_winner?.id ===
                                    match.team_contender_2?.id &&
                                  match.kataresult?.flags_contender_2! >
                                    match.kataresult?.flags_contender_1!
                                : match.team_winner?.id ===
                                    match.team_contender_2?.id &&
                                  match.kumiteresult?.points_contender_2! >
                                    match.kumiteresult?.points_contender_1!;
                              const teamMatchFinished = isKata
                                ? (!match.ongoing &&
                                    match.kataresult?.flags_contender_2 !=
                                      null &&
                                    match.kataresult?.flags_contender_1 !=
                                      null &&
                                    match.team_winner !== null) ||
                                  (!match.ongoing &&
                                    match.kataresult === null &&
                                    match.team_winner !== null)
                                : (!match.ongoing &&
                                    match.kumiteresult?.points_contender_2 !=
                                      null &&
                                    match.kumiteresult?.points_contender_1 !=
                                      null &&
                                    match.team_winner !== null) ||
                                  (!match.ongoing &&
                                    match.kumiteresult === null &&
                                    match.team_winner !== null);
                              return (
                                <Grid
                                  container
                                  size={12}
                                  spacing={2}
                                  key={index}
                                >
                                  {roundNumber === 0 && (
                                    <Grid
                                      container
                                      size={12}
                                      justifyContent={"flex-end"}
                                    >
                                      <Box
                                        sx={{
                                          width: "fit-content",
                                          border: "1px solid #1976d2",
                                          fontSize: 12,
                                          px: 1,
                                          py: 0.5,
                                          borderRadius: 3,
                                        }}
                                      >
                                        {match.match_number === 1
                                          ? "1º e 2º Lugares"
                                          : "3º e 4º Lugares"}
                                      </Box>
                                    </Grid>
                                  )}
                                  <Grid
                                    size={12}
                                    container
                                    direction={"column"}
                                    spacing={2}
                                  >
                                    {bracketsData?.find(
                                      (item) =>
                                        watch("bracket") === String(item.id),
                                    )?.is_team ? (
                                      <>
                                        <SingleTeamContenderCard
                                          contenderNumber={1}
                                          isMatchFinished={teamMatchFinished}
                                          isWinner={!is2WinnerTeam}
                                          matchNumber={match.match_number}
                                          ongoing={match.ongoing ?? false}
                                          points={
                                            isKata
                                              ? match.kataresult === null ||
                                                (match.kataresult
                                                  ?.flags_contender_1 === 0 &&
                                                  match.kataresult
                                                    ?.flags_contender_2 === 0)
                                                ? 99
                                                : match.kataresult
                                                    ?.flags_contender_1
                                              : match.kumiteresult === null ||
                                                  (match.kumiteresult
                                                    ?.points_contender_1 ===
                                                    0 &&
                                                    match.kumiteresult
                                                      ?.points_contender_2 ===
                                                      0)
                                                ? 99
                                                : match.kumiteresult
                                                    ?.points_contender_1!
                                          }
                                          roundNumber={0}
                                          teamData={match.team_contender_1}
                                          dorsalData={
                                            match.team_contender_1_dorsals
                                          }
                                        ></SingleTeamContenderCard>
                                        <SingleTeamContenderCard
                                          contenderNumber={2}
                                          isMatchFinished={teamMatchFinished}
                                          isWinner={is2WinnerTeam}
                                          matchNumber={match.match_number}
                                          ongoing={match.ongoing ?? false}
                                          points={
                                            isKata
                                              ? match.kataresult === null ||
                                                (match.kataresult
                                                  ?.flags_contender_1 === 0 &&
                                                  match.kataresult
                                                    ?.flags_contender_2 === 0)
                                                ? 99
                                                : match.kataresult
                                                    ?.flags_contender_2
                                              : match.kumiteresult === null ||
                                                  (match.kumiteresult
                                                    ?.points_contender_1 ===
                                                    0 &&
                                                    match.kumiteresult
                                                      ?.points_contender_2 ===
                                                      0)
                                                ? 99
                                                : match.kumiteresult
                                                    ?.points_contender_2!
                                          }
                                          roundNumber={0}
                                          teamData={match.team_contender_2}
                                          dorsalData={
                                            match.team_contender_2_dorsals
                                          }
                                        ></SingleTeamContenderCard>
                                      </>
                                    ) : (
                                      <MatchCard
                                        match={match}
                                        isKata={isKata}
                                        isFirstRound={roundNumber === rounds[0]}
                                        actions={
                                          <Grid
                                            container
                                            direction={"column"}
                                            p={1}
                                          >
                                            {[
                                              "subed_club",
                                              "free_club",
                                              undefined,
                                            ].includes(
                                              props.userRole,
                                            ) ? null : (
                                              <>
                                                <Tooltip
                                                  title="Fazer Alterações"
                                                  placement="top"
                                                >
                                                  <span>
                                                    <IconButton
                                                      size="small"
                                                      color="warning"
                                                      onClick={() => {
                                                        handleModalOpen(
                                                          match.id,
                                                          true,
                                                        );
                                                      }}
                                                    >
                                                      <Settings />
                                                    </IconButton>
                                                  </span>
                                                </Tooltip>
                                                <Tooltip
                                                  title={
                                                    match.ongoing
                                                      ? "Remover de Direto"
                                                      : "Pôr em Direto"
                                                  }
                                                  placement="right"
                                                >
                                                  <span>
                                                    <IconButton
                                                      size="small"
                                                      color={
                                                        match.ongoing
                                                          ? "error"
                                                          : "success"
                                                      }
                                                      disabled={
                                                        (!match.ongoing &&
                                                          match.kataresult ===
                                                            null &&
                                                          match.winner !==
                                                            null) ||
                                                        (!match.ongoing &&
                                                          match.kumiteresult ===
                                                            null &&
                                                          match.winner !== null)
                                                      }
                                                      onClick={() => {
                                                        if (match.ongoing) {
                                                          patchOngoingMatch.mutate(
                                                            {
                                                              matchId: Number(
                                                                match.id,
                                                              ),
                                                              data: {
                                                                ongoing: false,
                                                              },
                                                            },
                                                          );
                                                        } else {
                                                          patchOngoingMatch.mutate(
                                                            {
                                                              matchId: Number(
                                                                match.id,
                                                              ),
                                                              data: {
                                                                ongoing: true,
                                                              },
                                                            },
                                                          );
                                                        }
                                                      }}
                                                    >
                                                      <LiveTv />
                                                    </IconButton>
                                                  </span>
                                                </Tooltip>
                                              </>
                                            )}

                                            <Tooltip title="Consultar">
                                              <span>
                                                <IconButton
                                                  size="small"
                                                  color="info"
                                                  // disabled={
                                                  //   match.kataresult === null ||
                                                  //   match.winner === null
                                                  // }
                                                  onClick={() => {
                                                    handleModalOpen(
                                                      match.id,
                                                      false,
                                                    );
                                                  }}
                                                >
                                                  <Visibility />
                                                </IconButton>
                                              </span>
                                            </Tooltip>
                                          </Grid>
                                        }
                                      />
                                    )}
                                  </Grid>
                                </Grid>
                              );
                            })}
                        </Grid>
                      </Grid>
                    </Fragment>
                  ))}
                  {isScoringEntriesLoading ? (
                    <Grid mt={5} container size={12} justifyContent={"center"}>
                      <CircularProgress />
                    </Grid>
                  ) : scoringEntriesError ? (
                    <Grid
                      my={3}
                      container
                      justifyContent="center"
                      direction="column"
                      size={12}
                    >
                      <Typography variant="body2" color="textDisabled">
                        Ocorreu um erro ao encontrar as Partidas disponíveis
                        para o Escalão selecionado, tente mais tarde ou contacte
                        um administrador.
                      </Typography>
                      <Button onClick={() => matchesRefetch()}>
                        Refrescar
                      </Button>
                    </Grid>
                  ) : scoringEntriesData !== undefined &&
                    scoringEntriesData.length > 0 ? (
                    <Grid
                      container
                      direction={"column"}
                      alignItems={"center"}
                      justifyContent={"center"}
                      textAlign={"center"}
                      border={"0.2px solid red"}
                      borderRadius={4}
                      bgcolor={"#fafafa"}
                      p={3}
                      pb={4}
                      boxShadow={4}
                      width={"1000px"}
                      sx={{
                        opacity: 0.85,
                        transform: "rotate(-90deg)",
                        transformOrigin: "center",
                      }}
                    >
                      <Typography variant="h4">
                        Vencedores seguem para Finais
                      </Typography>
                      <Tooltip placement="top" title="Ir para Finais">
                        <span>
                          <IconButton
                            sx={{
                              transition: "0.3s",
                              borderRadius: 4,
                              p: 1.5,
                              px: 2,
                              border: 4,
                              borderColor: "lightgray",
                              bgcolor: "red",
                              transform: "rotate(90deg)",
                              transformOrigin: "center",
                              "&:hover": {
                                transform: "rotate(90deg)",
                                transformOrigin: "center",
                                boxShadow: 6,
                                borderColor: "red",
                                bgcolor: "red",
                              },
                            }}
                            onClick={() => {
                              setTab(1);
                              changeTab("1");
                              window.scrollTo(0, 300);
                            }}
                          >
                            <East sx={{ color: "white" }}></East>
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Grid>
                  ) : null}
                </Grid>
              </Grid>
            ) : tab === 0 && matchesData?.length === 0 ? (
              <Grid my={3} container justifyContent="center" size={12}>
                <Typography>
                  Não existem provas de Eliminatórias para o Escalão
                  selecionado.
                </Typography>
              </Grid>
            ) : scoringEntriesData?.length === 0 && tab === 1 ? (
              <Grid my={3} container justifyContent="center" size={12}>
                <Typography>
                  Não existem provas de Finais para o Escalão selecionado.
                </Typography>
              </Grid>
            ) : has_finals && scoringEntriesData?.length !== 0 && tab === 1 ? (
              <Grid
                overflow={"auto"}
                container
                size={12}
                spacing={2}
                m={6}
                px={6}
                pb={3}
                sx={{
                  maskImage:
                    "linear-gradient(to left, transparent 0%, black 5%, black 95%, transparent 100%)",
                  "&::-webkit-scrollbar": {
                    height: 5,
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#f1f1f1",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#888",
                    borderRadius: 10,
                  },
                }}
              >
                {scoringEntriesData?.map((entry, index) => (
                  <>
                    <Grid size={12} key={index}>
                      {entry.ongoing && (
                        <Box
                          sx={{
                            mt: 1,
                            width: "fit-content",
                            bgcolor: "#f59e0b",
                            color: "white",
                            fontSize: 12,
                            fontWeight: 700,
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            letterSpacing: 1,
                          }}
                        >
                          LIVE
                        </Box>
                      )}
                    </Grid>
                    <Grid size={10}>
                      {bracketsData?.find(
                        (item) => watch("bracket") === String(item.id),
                      )?.is_team ? (
                        <SingleTeamContenderCard
                          contenderNumber={index % 2 === 0 ? 1 : 2}
                          isMatchFinished={false}
                          isWinner={true}
                          matchNumber={entry.entry_number}
                          ongoing={entry.ongoing ?? false}
                          points={
                            Number(entry.score) === 0 ? 99 : Number(entry.score)
                          }
                          roundNumber={0}
                          teamData={entry.team}
                          rank={entry.rank!}
                          dorsalData={entry.team_dorsal}
                        ></SingleTeamContenderCard>
                      ) : (
                        <SingleContenderCard
                          key={index}
                          roundNumber={0}
                          matchNumber={entry.entry_number}
                          contenderNumber={index % 2 === 0 ? 1 : 2}
                          isWinner={true}
                          points={
                            Number(entry.score) === 0 ? 99 : Number(entry.score)
                          }
                          contenderInfo={entry.person}
                          isMatchFinished={false}
                          ongoing={entry.ongoing ?? false}
                          rank={entry.rank!}
                          dorsal={entry.person_dorsal}
                        ></SingleContenderCard>
                      )}
                    </Grid>
                    <Grid
                      size={2}
                      borderRadius={4}
                      bgcolor={"#fdecea"}
                      container
                      alignItems={"center"}
                      border={"0.2px solid red"}
                      justifyContent={"space-evenly"}
                      alignContent={"space-evenly"}
                      minWidth={50}
                    >
                      {["subed_club", "free_club", undefined].includes(
                        props.userRole,
                      ) ? null : (
                        <>
                          <Tooltip title="Fazer Alterações" placement="top">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  handleScoringModalOpen(
                                    entry.id,
                                    true,
                                    Boolean(
                                      bracketsData?.find(
                                        (item) =>
                                          watch("bracket") === String(item.id),
                                      )?.is_team,
                                    ),
                                  );
                                }}
                              >
                                <Settings />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip
                            title={
                              entry.ongoing
                                ? "Remover de Direto"
                                : "Pôr em Direto"
                            }
                            placement="top"
                          >
                            <span>
                              <IconButton
                                size="small"
                                color={entry.ongoing ? "error" : "success"}
                                onClick={() => {
                                  if (entry.ongoing) {
                                    patchOngoingScoringEntry.mutate({
                                      scoringEntryId: Number(entry.id),
                                      data: { ongoing: false },
                                    });
                                  } else {
                                    patchOngoingScoringEntry.mutate({
                                      scoringEntryId: Number(entry.id),
                                      data: { ongoing: true },
                                    });
                                  }
                                }}
                              >
                                <LiveTv />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </>
                      )}
                      <Tooltip title="Consultar" placement="top">
                        <span>
                          <IconButton
                            size="small"
                            disabled={Boolean(
                              (bracketsData?.find(
                                (item) => watch("bracket") === String(item.id),
                              )?.is_team &&
                                entry.team == null) ||
                              (!bracketsData?.find(
                                (item) => watch("bracket") === String(item.id),
                              )?.is_team &&
                                entry.person == null),
                            )}
                            onClick={() => {
                              handleScoringModalOpen(
                                entry.id,
                                false,
                                Boolean(
                                  bracketsData?.find(
                                    (item) =>
                                      watch("bracket") === String(item.id),
                                  )?.is_team,
                                ),
                              );
                            }}
                          >
                            <Visibility />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Grid>
                  </>
                ))}
              </Grid>
            ) : null}
          </Card>
        </Grid>
      )}
      {(rounds.length === 0 && tab === 0) ||
      (scoringEntriesData?.length === 0 && tab === 1) ||
      watch("bracket") === "" ? null : (
        <Grid size={12} container spacing={3} pl={7} mt={3} gap={5}>
          <Typography variant="body2" fontWeight={500}>
            bye - Não tem registo
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            TBD - A aguardar resultado da ronda anterior
          </Typography>
        </Grid>
      )}
      <MatchInfoModal
        handleModalClose={handleModalClose}
        isModalOpen={isMatchInfoModalOpen && !isPrivateBracketForClub}
        edit={isEditMode}
        matchData={matchesData?.find((item) => item.id === selectedForInfo)}
        brackedId={Number(watch("bracket"))}
        isKata={isKata}
        team={Boolean(
          bracketsData?.find((item) => watch("bracket") === String(item.id))
            ?.is_team,
        )}
      ></MatchInfoModal>
      <ScoringEntryInfoModal
        brackedId={Number(watch("bracket"))}
        edit={isEditMode}
        handleModalClose={handleScoringModalClose}
        isModalOpen={isScoringEntryInfoModalOpen && !isPrivateBracketForClub}
        scoringEntryData={scoringEntriesData?.find(
          (item) => item.id === selectedForInfo,
        )}
        team={isTeam}
      ></ScoringEntryInfoModal>
      <MergeBracketModal
        handleClose={handleMergeModalClose}
        isOpen={isMergeModalOpen}
        title={bracketsData?.find(
          (item) => watch("bracket") === String(item.id),
        )}
      ></MergeBracketModal>
      <ReGenBracketDrawModal
        handleClose={handleReGenModalClose}
        isOpen={isReGenModalOpen}
        bracketInfo={bracketsData?.find(
          (item) => watch("bracket") === String(item.id),
        )}
        setValue={setValue}
        setError={setError}
      ></ReGenBracketDrawModal>
      {isRegistrationsModalOpen && selectedBracket && (
        <BracketRegistrationsModal
          isOpen={isRegistrationsModalOpen}
          handleClose={() => setIsRegistrationsModalOpen(false)}
          bracketId={selectedBracket.id}
          bracketName={selectedBracket.name}
          isTeam={Boolean(selectedBracket.is_team)}
          userRole={props.userRole}
        />
      )}
    </>
  );
}

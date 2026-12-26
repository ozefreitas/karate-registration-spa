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
import { CheckCircle, Close, EmojiEvents } from "@mui/icons-material";
import MatchDetailCard from "./MatchDetailCard";
import MatchDetailEditCard from "./MatchDetailEditCard";
import { useForm } from "react-hook-form";
import { drawsHooks } from "../../hooks";
import { RoundsOptions } from "../../config";
import { callNotiStack } from "../../utils/utils";
import { useSnackbar } from "notistack";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function MatchInfoModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    matchData?: any;
    brackedId: number;
    edit: boolean;
    isKata?: boolean;
    team?: boolean;
  }>,
) {
  const { enqueueSnackbar } = useSnackbar();
  const [selectedWinner, setSelectedWinner] = React.useState<string>("");
  const updateMatch = drawsHooks.useUpdateMatch();
  const patchMatchWinner = drawsHooks.usePatchMatchWinner();

  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      contender_1:
        props.matchData?.contender_1 === null
          ? ""
          : props.matchData?.contender_1.id,
      contender_2:
        props.matchData?.contender_2 === null
          ? ""
          : props.matchData?.contender_2.id,
      team_contender_1:
        props.matchData?.team_contender_1 === null
          ? ""
          : props.matchData?.team_contender_1.id,
      team_contender_2:
        props.matchData?.team_contender_2 === null
          ? ""
          : props.matchData?.team_contender_2.id,
      kata_contender_1: props.matchData?.kataresult?.kata_contender_1,
      flags_contender_1: props.matchData?.kataresult?.flags_contender_1,
      kata_contender_2: props.matchData?.kataresult?.kata_contender_2,
      flags_contender_2: props.matchData?.kataresult?.flags_contender_2,
      points_contender_1: props.matchData?.kumiteresult?.points_contender_1,
      points_contender_2: props.matchData?.kumiteresult?.points_contender_2,
      contender_1_present: !props.matchData?.contender_1_present,
      contender_2_present: !props.matchData?.contender_2_present,
      team_contender_1_present: !props.matchData?.team_contender_1_present,
      team_contender_2_present: !props.matchData?.team_contender_2_present,
    },
  });

  React.useEffect(() => {
    if (props.matchData) {
      reset({
        contender_1:
          props.matchData?.contender_1 === null
            ? ""
            : props.matchData?.contender_1.id,
        contender_2:
          props.matchData?.contender_2 === null
            ? ""
            : props.matchData?.contender_2.id,
        team_contender_1:
          props.matchData?.team_contender_1 === null
            ? ""
            : props.matchData?.team_contender_1.id,
        team_contender_2:
          props.matchData?.team_contender_2 === null
            ? ""
            : props.matchData?.team_contender_2.id,
        kata_contender_1: props.matchData.kataresult?.kata_contender_1 ?? "",
        flags_contender_1: props.matchData.kataresult?.flags_contender_1 ?? 0,
        kata_contender_2: props.matchData.kataresult?.kata_contender_2 ?? "",
        flags_contender_2: props.matchData.kataresult?.flags_contender_2 ?? 0,
        points_contender_1:
          props.matchData?.kumiteresult?.points_contender_1 ?? 0,
        points_contender_2:
          props.matchData?.kumiteresult?.points_contender_2 ?? 0,
        contender_1_present: props.matchData?.contender_1_present !== true,
        contender_2_present: props.matchData?.contender_2_present !== true,
        team_contender_1_present:
          props.matchData?.team_contender_1_present !== true,
        team_contender_2_present:
          props.matchData?.team_contender_2_present !== true,
      });

      if (props.matchData.winner === null) {
        setSelectedWinner("");
      } else {
        setSelectedWinner(
          props.matchData.winner.id === props.matchData.contender_1.id
            ? "SHIRO"
            : "AKA",
        );
      }
    }
  }, [props.matchData]);

  interface KataResultPayload {
    flags_contender_1: number;
    flags_contender_2: number;
    kata_contender_1: string;
    kata_contender_2: string;
  }

  interface MatchPayload {
    kataresult: KataResultPayload | null;
    contender_1: string | null;
    contender_2: string | null;
    winner: string | null;
    team_contender_1: string | null;
    team_contender_2: string | null;
    contender_1_present: boolean;
    contender_2_present: boolean;
    team_contender_1_present: boolean;
    team_contender_2_present: boolean;
  }

  const onKataSubmit = (data: any) => {
    // check if contender with most flags is the one selected as winner
    if (
      data.flags_contender_1 > data.flags_contender_2 &&
      selectedWinner === "AKA"
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Vencedor selecionado não é o que tem mais bandeiras! Verifique o resultado.",
        "error",
      );
      return;
    }
    if (
      data.flags_contender_2 > data.flags_contender_1 &&
      selectedWinner === "SHIRO"
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Vencedor selecionado não é o que tem mais bandeiras! Verifique o resultado.",
        "error",
      );
      return;
    }

    // veriry if sum equals 5 when flags are not 0
    if (
      Number(data.flags_contender_1) !== 0 &&
      Number(data.flags_contender_2) !== 0 &&
      Number(data.flags_contender_1) + Number(data.flags_contender_2) !== 5
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Soma de bandeira não resulta em 5. Retifique!",
        "error",
      );
      return;
    }

    // if flags are 0, cannot submit a winner
    if (
      data.flags_contender_1 === 0 &&
      data.flags_contender_2 === 0 &&
      selectedWinner !== ""
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Atribua as bandeiras da partida para submeter um vencedor.",
        "error",
      );
      return;
    }

    const payload: MatchPayload = {
      kataresult: {
        flags_contender_1: data.flags_contender_1,
        flags_contender_2: data.flags_contender_2,
        kata_contender_1: data.kata_contender_1,
        kata_contender_2: data.kata_contender_2,
      },
      contender_1: data.contender_1 === "" ? null : data.contender_1,
      contender_2: data.contender_2 === "" ? null : data.contender_2,
      winner:
        selectedWinner === "SHIRO"
          ? data.contender_1
          : selectedWinner === "AKA"
            ? data.contender_2
            : null,
      team_contender_1:
        data.team_contender_1 === "" ? null : data.team_contender_1,
      team_contender_2:
        data.team_contender_2 === "" ? null : data.team_contender_2,
      contender_1_present: data.contender_1_present !== true,
      contender_2_present: data.contender_2_present !== true,
      team_contender_1_present: data.team_contender_1_present !== true,
      team_contender_2_present: data.team_contender_2_present !== true,
    };

    const kataFields: KataResultPayload = {
      flags_contender_1: data.flags_contender_1 ?? 0,
      flags_contender_2: data.flags_contender_2 ?? 0,
      kata_contender_1: data.kata_contender_1 ?? "",
      kata_contender_2: data.kata_contender_2 ?? "",
    };

    const kataHasValue =
      kataFields.flags_contender_1 !== 0 ||
      kataFields.flags_contender_2 !== 0 ||
      kataFields.kata_contender_1 !== "" ||
      kataFields.kata_contender_2 !== "";

    payload.kataresult = kataHasValue ? kataFields : null;

    if (selectedWinner !== "") {
      const winner = { winner: selectedWinner === "SHIRO" ? 1 : 2 };
      patchMatchWinner.mutate({ matchId: props.matchData.id, data: winner });
    }
    updateMatch.mutate(
      { matchId: props.matchData.id, data: payload },
      {
        onSuccess: () => {
          props.handleModalClose();
          setSelectedWinner("");
        },
      },
    );
  };

  const onKumiteSubmit = (data: any) => {
    if (
      data.points_contender_1 > data.points_contender_2 &&
      selectedWinner === "AKA"
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Vencedor selecionado não é o que tem mais pontos! Verifique o resultado.",
        "error",
      );
      return;
    }
    if (
      data.points_contender_2 > data.points_contender_1 &&
      selectedWinner === "SHIRO"
    ) {
      callNotiStack(
        enqueueSnackbar,
        "Vencedor selecionado não é o que tem mais pontos! Verifique o resultado.",
        "error",
      );
      return;
    }
    const payload = {
      kumiteresult: {
        points_contender_1: data.points_contender_1,
        points_contender_2: data.points_contender_2,
        points_conceded_contender_1: data.points_contender_2,
        points_conceded_contender_2: data.points_contender_1,
      },
      contender_1: data.contender_1 === "" ? null : data.contender_1,
      contender_2: data.contender_2 === "" ? null : data.contender_2,
      ongoing: true,
      winner:
        selectedWinner === "SHIRO"
          ? data.contender_1
          : selectedWinner === "AKA"
            ? data.contender_2
            : null,
      team_contender_1:
        data.team_contender_1 === "" ? null : data.team_contender_1,
      team_contender_2:
        data.team_contender_2 === "" ? null : data.team_contender_2,
      contender_1_present: data.contender_1_present !== true,
      contender_2_present: data.contender_2_present !== true,
      team_contender_1_present: data.team_contender_1_present !== true,
      team_contender_2_present: data.team_contender_2_present !== true,
    };
    if (selectedWinner !== "") {
      const winner = { winner: selectedWinner === "SHIRO" ? 1 : 2 };
      patchMatchWinner.mutate({ matchId: props.matchData.id, data: winner });
    }
    if (
      selectedWinner !== "" &&
      props.matchData.round_number === 0 &&
      props.matchData.match_number === 1
    ) {
      payload["ongoing"] = false;
    }
    updateMatch.mutate(
      { matchId: props.matchData.id, data: payload },
      {
        onSuccess: () => {
          props.handleModalClose();
          setSelectedWinner("");
        },
      },
    );
  };

  return (
    <Dialog
      fullWidth
      maxWidth={props.team ? "lg" : "md"}
      open={props.isModalOpen}
      sx={{
        "& .MuiDialog-paper": {
          bgcolor: "background.paper",
          color: "text.primary",
        },
      }}
      onClose={() => {
        props.handleModalClose();
        if (props.matchData.winner === null) {
          setSelectedWinner("");
        }
      }}
      slots={{
        transition: Transition,
      }}
    >
      <DialogTitle
        sx={{
          borderTop: "4px solid",
          borderColor: "error.main",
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
              label={
                RoundsOptions.find(
                  (item) =>
                    Number(item.value) === props.matchData?.round_number,
                )?.label
              }
            ></Chip>
            <Typography fontWeight={"bold"} m={2} ml={1} variant="h4">
              {props.matchData?.name}
            </Typography>
          </Grid>
          <IconButton
            onClick={props.handleModalClose}
            sx={{
              bgcolor: "background.default",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Grid>
      </DialogTitle>
      <DialogContent>
        <Grid container columnSpacing={5} rowSpacing={2} size={12}>
          <Grid size={6}>
            {props.edit ? (
              <MatchDetailEditCard
                isKata={props.isKata!}
                color="Shiro"
                control={control}
                watch={watch}
                bracketId={props.brackedId}
                team={props.team}
              ></MatchDetailEditCard>
            ) : (
              <MatchDetailCard
                isKata={props.isKata!}
                color="Shiro"
                contenderInfo={
                  props.team
                    ? props.matchData?.team_contender_1
                    : props.matchData?.contender_1
                }
                matchInfo={props.matchData}
                team={props.team}
              ></MatchDetailCard>
            )}
          </Grid>
          <Grid size={6}>
            {props.edit ? (
              <MatchDetailEditCard
                isKata={props.isKata!}
                color="Aka"
                control={control}
                watch={watch}
                bracketId={props.brackedId}
                reverse
                team={props.team}
              ></MatchDetailEditCard>
            ) : (
              <MatchDetailCard
                isKata={props.isKata!}
                color="Aka"
                contenderInfo={
                  props.team
                    ? props.matchData?.team_contender_2
                    : props.matchData?.contender_2
                }
                matchInfo={props.matchData}
                reverse
                team={props.team}
              ></MatchDetailCard>
            )}
          </Grid>
          {props.matchData?.winner === null && !props.edit ? null : props
              .matchData?.winner !== null && !props.edit ? (
            <Grid
              container
              justifyContent={"center"}
              alignItems={"center"}
              size={12}
              p={2.5}
              mt={3}
              borderRadius={3}
              bgcolor="action.hover"
              border="1px solid"
              borderColor="divider"
              gap={3}
            >
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ lineHeight: 1.7 }}
              >
                Vencedor:
              </Typography>
              <Typography variant="h5" fontWeight={"bold"} color="text.primary">
                {props.matchData?.winner.full_name}
              </Typography>
            </Grid>
          ) : props.edit ? (
            <Grid size={12} p={2}>
              <Stack spacing={0.5} mb={2.5} alignItems="center">
                <Typography variant="h6" fontWeight={700}>
                  Selecionar vencedor
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Escolha o lado vencedor. Clique novamente para limpar a
                  seleção.
                </Typography>
              </Stack>
              <Grid container spacing={2}>
                {(["SHIRO", "AKA"] as const).map((side) => {
                  const isSelected = selectedWinner === side;
                  const isAka = side === "AKA";

                  return (
                    <Grid key={side} size={{ xs: 12, sm: 6 }}>
                      <Button
                        fullWidth
                        variant="outlined"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedWinner(isSelected ? "" : side)
                        }
                        sx={{
                          minHeight: 112,
                          display: "flex",
                          flexDirection: "column",
                          gap: 0.75,
                          borderRadius: 2.5,
                          borderWidth: isSelected ? 2 : 1,
                          borderColor: isAka
                            ? isSelected
                              ? "error.main"
                              : "error.light"
                            : isSelected
                              ? "text.primary"
                              : "divider",
                          color:
                            isSelected && isAka
                              ? "error.contrastText"
                              : isAka
                                ? "error.main"
                                : "text.primary",
                          bgcolor: isAka
                            ? isSelected
                              ? "error.main"
                              : "background.paper"
                            : isSelected
                              ? "background.default"
                              : "background.paper",
                          "&:hover": {
                            borderWidth: 2,
                            borderColor: isAka ? "error.main" : "text.primary",
                            bgcolor: isAka
                              ? isSelected
                                ? "error.dark"
                                : "action.hover"
                              : "action.hover",
                          },
                        }}
                      >
                        {isSelected ? (
                          <CheckCircle fontSize="small" />
                        ) : (
                          <EmojiEvents fontSize="small" />
                        )}
                        <Typography variant="subtitle1" fontWeight={800}>
                          {side}
                        </Typography>
                        {isSelected && (
                          <Typography variant="caption">Selecionado</Typography>
                        )}
                      </Button>
                    </Grid>
                  );
                })}
              </Grid>
            </Grid>
          ) : null}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Stack
          direction={{
            xs: "row-reverse",
            sm: "row",
          }}
          sx={{
            p: 2,
            pt: 1,
            gap: 2,
            flexShrink: 0,
            alignSelf: { xs: "flex-end", sm: "center" },
          }}
        >
          {props.edit ? (
            <>
              <Button
                size="small"
                color="info"
                variant="contained"
                onClick={() => {
                  if (props.isKata) {
                    handleSubmit(onKataSubmit)();
                  } else {
                    handleSubmit(onKumiteSubmit)();
                  }
                }}
              >
                Confirmar
              </Button>
              <Button
                size="small"
                color="warning"
                variant="contained"
                onClick={() => {
                  reset();
                  if (props.matchData.winner === null) {
                    setSelectedWinner("");
                  } else {
                    setSelectedWinner(
                      props.matchData.winner.id ===
                        props.matchData.contender_1.id
                        ? "SHIRO"
                        : "AKA",
                    );
                  }
                }}
              >
                Reverter
              </Button>
            </>
          ) : null}
          <Button
            size="small"
            onClick={() => {
              props.handleModalClose();
              setSelectedWinner("");
            }}
          >
            Voltar
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

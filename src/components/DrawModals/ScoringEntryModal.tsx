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
  TextField,
} from "@mui/material";
import * as React from "react";
import Slide from "@mui/material/Slide";
import { TransitionProps } from "@mui/material/transitions";
import { Close } from "@mui/icons-material";
import MatchDetailCard from "./MatchDetailCard";
import MatchDetailEditCard from "./MatchDetailEditCard";
import { Controller, useForm } from "react-hook-form";
import { drawsHooks } from "../../hooks";
import { useTranslation } from "react-i18next";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function ScoringEntryModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    scoringEntryData?: any;
    brackedId: number;
    edit: boolean;
    team?: boolean;
  }>,
) {
  const { t } = useTranslation();
  const updateScoringEntry = drawsHooks.useUpdateScoringEntry();
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      person: props.team
        ? props.scoringEntryData?.team === null
          ? ""
          : props.scoringEntryData?.team.id
        : props.scoringEntryData?.person === null
          ? ""
          : props.scoringEntryData?.person.id,
      present: props.scoringEntryData?.present === true ? false : true,
      kata: props.scoringEntryData?.scoring_result?.kata ?? "",
      score_1: props.scoringEntryData?.scoring_result?.score_1 ?? "N/A",
      score_2: props.scoringEntryData?.scoring_result?.score_2 ?? "N/A",
      score_3: props.scoringEntryData?.scoring_result?.score_3 ?? "N/A",
      score_4: props.scoringEntryData?.scoring_result?.score_4 ?? "N/A",
      score_5: props.scoringEntryData?.scoring_result?.score_5 ?? "N/A",
    },
  });

  React.useEffect(() => {
    if (props.scoringEntryData) {
      reset({
        person: props.team
          ? props.scoringEntryData?.team === null
            ? ""
            : props.scoringEntryData?.team.id
          : props.scoringEntryData?.person === null
            ? ""
            : props.scoringEntryData?.person.id,
        kata: props.scoringEntryData?.scoring_result?.kata ?? "",
        present: props.scoringEntryData?.present === true ? false : true,
        score_1:
          props.scoringEntryData?.scoring_result?.score_1 === 0 ||
          props.scoringEntryData?.scoring_result?.score_1 === undefined
            ? "N/A"
            : props.scoringEntryData?.scoring_result?.score_1,
        score_2:
          props.scoringEntryData?.scoring_result?.score_2 === 0 ||
          props.scoringEntryData?.scoring_result?.score_2 === undefined
            ? "N/A"
            : props.scoringEntryData?.scoring_result?.score_2,
        score_3:
          props.scoringEntryData?.scoring_result?.score_3 === 0 ||
          props.scoringEntryData?.scoring_result?.score_3 === undefined
            ? "N/A"
            : props.scoringEntryData?.scoring_result?.score_3,
        score_4:
          props.scoringEntryData?.scoring_result?.score_4 === 0 ||
          props.scoringEntryData?.scoring_result?.score_4 === undefined
            ? "N/A"
            : props.scoringEntryData?.scoring_result?.score_4,
        score_5:
          props.scoringEntryData?.scoring_result?.score_5 === 0 ||
          props.scoringEntryData?.scoring_result?.score_5 === undefined
            ? "N/A"
            : props.scoringEntryData?.scoring_result?.score_5,
      });
    }
  }, [props.scoringEntryData, reset]);

  const onSubmit = (data: any) => {
    const payload = {
      scoring_result: {
        kata: data.kata,
        score_1: data.score_1 === "N/A" ? 0 : data.score_1,
        score_2: data.score_2 === "N/A" ? 0 : data.score_2,
        score_3: data.score_3 === "N/A" ? 0 : data.score_3,
        score_4: data.score_4 === "N/A" ? 0 : data.score_4,
        score_5: data.score_5 === "N/A" ? 0 : data.score_5,
      },
      person: null,
      team: null,
      present: data.present === true ? false : true,
    };
    if (props.team) {
      payload.team = data.person;
    } else {
      payload.person = data.person;
    }

    updateScoringEntry.mutate(
      { scoringEntryId: props.scoringEntryData.id, data: payload },
      {
        onSuccess: () => {
          props.handleModalClose();
        },
      },
    );
  };

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={props.isModalOpen}
      sx={{
        "& .MuiDialog-paper": {
          bgcolor: "background.paper",
          color: "text.primary",
        },
      }}
      onClose={() => {
        props.handleModalClose();
        reset();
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
            <Chip label={t("draw.finals")}></Chip>
            <Typography fontWeight={"bold"} m={2} ml={1} variant="h4">
              {props.scoringEntryData?.name}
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
          {props.edit ? (
            <MatchDetailEditCard
              color={
                props.scoringEntryData?.entry_number % 2 === 0 ? "Shiro" : "Aka"
              }
              control={control}
              bracketId={props.brackedId}
              scoring
              team={props.team}
              isKata={true}
              watch={watch}
            ></MatchDetailEditCard>
          ) : (
            <MatchDetailCard
              color={
                props.scoringEntryData?.entry_number % 2 === 0 ? "Shiro" : "Aka"
              }
              contenderInfo={
                props.team
                  ? props.scoringEntryData?.team
                  : props.scoringEntryData?.person
              }
              matchInfo={props.scoringEntryData}
              scoring
              team={props.team}
              isKata={true}
            ></MatchDetailCard>
          )}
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
            spacing={3}
          >
            {["score_1", "score_2", "score_3", "score_4", "score_5"].map(
              (scoreName: any, index: any) => (
                <Grid key={index} size={2.2}>
                  <Controller
                    name={scoreName}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        color="warning"
                        placeholder="0.0"
                        type={props.edit ? "number" : "text"}
                        variant={props.edit ? "outlined" : "standard"}
                        label={`Score ${index + 1}`}
                        disabled={!props.scoringEntryData?.present}
                        fullWidth
                        slotProps={{
                          input: {
                            readOnly: !props.edit,
                            disableUnderline: true,
                            style: {
                              fontSize: 18,
                              marginRight: 10,
                            },
                          },
                        }}
                        sx={{
                          "& .MuiInputBase-input": {
                            textAlign: props.edit ? "left" : "center",
                            color:
                              field.value === "N/A"
                                ? "text.disabled"
                                : "text.primary",
                          },
                        }}
                        required={props.edit}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                      ></TextField>
                    )}
                  ></Controller>
                </Grid>
              ),
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Stack
          direction="row"
          sx={{
            p: 1,
            gap: 1,
            flexShrink: 0,
          }}
        >
          {props.edit ? (
            <>
              <Button
                size="small"
                color="info"
                variant="contained"
                onClick={() => handleSubmit(onSubmit)()}
              >
                {t("common.confirm")}
              </Button>
              <Button
                size="small"
                color="warning"
                variant="contained"
                onClick={() => {
                  reset();
                }}
              >
                {t("draw.revert")}
              </Button>
            </>
          ) : null}
          <Button
            size="small"
            onClick={() => {
              props.handleModalClose();
              reset();
            }}
          >
            {t("common.back")}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

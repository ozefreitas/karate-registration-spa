import {
  Typography,
  Grid,
  FormHelperText,
  ListItem,
  Tooltip,
  IconButton,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  FormControl,
  FormLabel,
  Stack,
  FormControlLabel,
  Switch,
  TextField,
  InputAdornment,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { disciplinesHooks, drawsHooks } from "../../hooks";
import { useMemo, useState } from "react";
import {
  Add,
  Clear,
  KeyboardArrowLeft,
  KeyboardArrowRight,
  Remove,
} from "@mui/icons-material";
import AllUseTable from "../Table/AllUseTable";
import { useAuth } from "../../access/GlobalAuthProvider";
import { Trans, useTranslation } from "react-i18next";

export default function ReGenBracketDrawModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: any;
    bracketInfo: any;
    setValue: any;
    setError: any;
  }>,
) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      remove_athletes: false,
      add_athletes: false,
      splitClubs: false,
      splitFavourites: false,
      finalsSize: props.bracketInfo?.draw_type !== "Misto" ? "8" : "",
    },
  });
  const [selectedAthletesToRemove, setSelectedAthletesToRemove] = useState<
    string[]
  >([]);
  const [selectedAthletesToAdd, setSelectedAthletesToAdd] = useState<string[]>(
    [],
  );
  const [isRemoveAthletesSectionOpen, setIsRemoveAthletesSectionOpen] =
    useState<boolean>(false);
  const [isAddAthletesSectionOpen, setIsAddAthletesSectionOpen] =
    useState<boolean>(false);
  const isTeamBracket = Boolean(props.bracketInfo?.is_team);
  const { data: bracketMembersData } = drawsHooks.useMembersPerBracketData(
    props.bracketInfo?.id,
    props.isOpen && !isTeamBracket,
  );
  const { data: excludedBracketMembersData } =
    drawsHooks.useExcludedPersonsPerBracketData(
      props.bracketInfo?.id,
      props.isOpen && !isTeamBracket,
    );
  const { data: bracketTeamsData } = drawsHooks.useTeamsPerBracketData(
    props.bracketInfo?.id,
    props.isOpen && isTeamBracket,
  );
  const { data: singleDisciplinesData } =
    disciplinesHooks.useFetchSingleDisciplines(
      props.bracketInfo?.discipline,
      props.isOpen && !isTeamBracket,
    );

  const bracketMembersRows = useMemo(() => {
    return bracketMembersData?.map((person) => ({
      id: person.id,
      full_name: person.full_name,
      gender: person.gender === "Masculino" ? "M" : "F",
      username: person.club,
      age: person.age,
      weight: person.weight ?? "N/A",
    }));
  }, [bracketMembersData]);

  const bracketTeamsRows = useMemo(() => {
    return bracketTeamsData?.map((teamInfo) => ({
      id: teamInfo.id,
      athlete1:
        teamInfo.athlete1 === null ? (
          <Typography color="textDisabled">N/A</Typography>
        ) : (
          teamInfo.athlete1?.full_name
        ),
      athlete2:
        teamInfo.athlete2 === null ? (
          <Typography color="textDisabled">N/A</Typography>
        ) : (
          teamInfo.athlete2?.full_name
        ),
      athlete3:
        teamInfo.athlete3 === null ? (
          <Typography color="textDisabled">N/A</Typography>
        ) : (
          teamInfo.athlete3?.full_name
        ),
      gender: teamInfo.gender,
      club: teamInfo.club,
    }));
  }, [bracketTeamsData]);

  const disciplineIndividualsRegistrationsRows = useMemo(() => {
    const bracketCreatedAt = Date.parse(props.bracketInfo?.created_at ?? "");
    if (!Number.isFinite(bracketCreatedAt)) return [];

    const currentPersonIds = new Set(
      (bracketMembersData ?? []).map((person) => person.id),
    );
    const excludedPersonIds = new Set(
      (excludedBracketMembersData ?? []).map((person) => person.id),
    );
    const seenPersonIds = new Set<string>();
    return (singleDisciplinesData?.individuals ?? [])
      .filter((registration) => {
        const addedAt = Date.parse(registration.added_at ?? "");
        const personId = registration.person.id;
        const isCorrectGender =
          props.bracketInfo?.category?.gender === "Misto" ||
          registration.person.gender === props.bracketInfo?.category.gender;

        if (
          registration.is_merge_source ||
          !Number.isFinite(addedAt) ||
          (addedAt <= bracketCreatedAt && !excludedPersonIds.has(personId)) ||
          currentPersonIds.has(personId) ||
          !isCorrectGender ||
          seenPersonIds.has(personId)
        ) {
          return false;
        }

        seenPersonIds.add(personId);
        return true;
      })
      .map((person) => ({
        id: person.person.id,
        full_name: person.person.full_name,
        gender: person.person.gender === "Masculino" ? "M" : "F",
        username: person.person.club,
        age: person.person.age,
        weight: person.person.weight ?? "N/A",
      }));
  }, [singleDisciplinesData, props.bracketInfo]);

  const membersColumnMapping = [
    { key: "full_name", label: "draw.columns.name" },
    { key: "gender", label: "draw.columns.gender" },
    { key: "username", label: "draw.columns.club" },
    { key: "age", label: "draw.columns.age" },
    { key: "weight", label: "draw.columns.weight" },
  ].map((column) => ({ ...column, label: t(column.label) }));

  const teamsColumnMapping = [
    { key: "athlete1", label: "draw.columns.athlete1" },
    { key: "athlete2", label: "draw.columns.athlete2" },
    { key: "athlete3", label: "draw.columns.athlete3" },
    { key: "gender", label: "draw.columns.gender" },
    { key: "club", label: "draw.columns.club" },
  ].map((column) => ({ ...column, label: t(column.label) }));

  const generateBracketDraw = drawsHooks.useGenerateBracketDraw();

  const onSubmit = (data: any) => {
    generateBracketDraw.mutate(
      {
        bracketId: props.bracketInfo.id,
        data: {
          splitClubs: data.splitClubs,
          splitFavourites: data.splitFavourites,
          finalsSize: data.finalsSize,
          removed_ids: selectedAthletesToRemove,
          added_ids: selectedAthletesToAdd,
        },
      },
      {
        onSuccess: () => {
          setIsAddAthletesSectionOpen(false);
          setIsRemoveAthletesSectionOpen(false);
          setSelectedAthletesToAdd([]);
          setSelectedAthletesToRemove([]);
          props.handleClose();
          props.setValue("bracket", "");
          props.setError("bracket", {
            message: t("draw.regen.reselect"),
          });
        },
      },
    );
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={() => {
        reset();
        setIsAddAthletesSectionOpen(false);
        setIsRemoveAthletesSectionOpen(false);
        props.handleClose();
      }}
      title={t("draw.regen.title", { name: props.bracketInfo?.name })}
      subheader={
        isAddAthletesSectionOpen
          ? props.bracketInfo?.is_team
            ? t("draw.regen.addNewTeams")
            : t("draw.regen.addNewAthletes")
          : isRemoveAthletesSectionOpen
            ? props.bracketInfo?.is_team
              ? t("draw.regen.removeTeams")
              : t("draw.regen.removeAthletes")
            : undefined
      }
      onSubmit={handleSubmit(onSubmit)}
      size="md"
    >
      {!isAddAthletesSectionOpen && !isRemoveAthletesSectionOpen ? (
        <Grid>
          <Typography px={2} pb={2} variant="body1">
            <Trans
              i18nKey="draw.regen.intro"
              components={{ strong: <strong /> }}
            />
          </Typography>
          <Grid mx={2} mt={2} container size={12}>
            <ListItem
              secondaryAction={
                <Tooltip
                  title={
                    props.bracketInfo?.is_team
                      ? t("draw.regen.removeTeams")
                      : t("draw.regen.removeAthletes")
                  }
                >
                  <span>
                    <IconButton
                      onClick={() => {
                        setIsRemoveAthletesSectionOpen(true);
                      }}
                      aria-label="go to select"
                    >
                      <KeyboardArrowRight color="success" />
                    </IconButton>
                  </span>
                </Tooltip>
              }
            >
              <ListItemButton
                sx={{ mr: 2 }}
                onClick={() => {
                  setIsRemoveAthletesSectionOpen(true);
                }}
              >
                <ListItemIcon>
                  <Remove color="error" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    props.bracketInfo?.is_team
                      ? t("draw.regen.removeTeams")
                      : t("draw.regen.removeAthletes")
                  }
                  secondary={
                    selectedAthletesToRemove.length > 0 && (
                      <Chip
                        sx={{ mt: 1 }}
                        label={t(
                          props.bracketInfo?.is_team
                            ? "draw.regen.selectedTeams"
                            : "draw.regen.selectedAthletes",
                          { count: selectedAthletesToRemove.length },
                        )}
                      ></Chip>
                    )
                  }
                />
              </ListItemButton>
            </ListItem>
          </Grid>
          <Grid mx={2} container size={12}>
            <ListItem
              secondaryAction={
                <Tooltip
                  title={
                    props.bracketInfo?.is_team
                      ? t("draw.regen.addTeams")
                      : t("draw.regen.addAthletes")
                  }
                >
                  <span>
                    <IconButton
                      onClick={() => {
                        setIsAddAthletesSectionOpen(true);
                      }}
                      aria-label="go to disciplines selection"
                    >
                      <KeyboardArrowRight color="success" />
                    </IconButton>
                  </span>
                </Tooltip>
              }
            >
              <ListItemButton
                sx={{ mr: 2 }}
                onClick={() => {
                  setIsAddAthletesSectionOpen(true);
                }}
              >
                <ListItemIcon>
                  <Add color="success" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    props.bracketInfo?.is_team
                      ? t("draw.regen.addTeams")
                      : t("draw.regen.addAthletes")
                  }
                  secondary={
                    selectedAthletesToAdd.length > 0 && (
                      <Chip
                        sx={{ mt: 1 }}
                        label={t(
                          props.bracketInfo?.is_team
                            ? "draw.regen.selectedTeams"
                            : "draw.regen.selectedAthletes",
                          { count: selectedAthletesToAdd.length },
                        )}
                      ></Chip>
                    )
                  }
                />
              </ListItemButton>
              <Divider />
            </ListItem>
          </Grid>
          <Grid p={3} pb={1} size={6}>
            <Controller
              name="finalsSize"
              control={control}
              render={({ field }) => (
                <TextField
                  color="warning"
                  variant={"outlined"}
                  type="number"
                  fullWidth
                  disabled={props.bracketInfo?.draw_type !== "Misto"}
                  label={t("draw.regen.finalsSize")}
                  slotProps={{
                    input: {
                      inputProps: {
                        min: 0,
                        max: 100,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            disabled={
                              watch("finalsSize") === "" ||
                              props.bracketInfo?.draw_type !== "Misto"
                            }
                            onClick={() => setValue("finalsSize", "")}
                            edge="end"
                          >
                            <Clear
                              color={
                                watch("finalsSize") === "" ||
                                props.bracketInfo?.draw_type !== "Misto"
                                  ? "disabled"
                                  : "error"
                              }
                            ></Clear>
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                  }}
                  error={!!errors.finalsSize}
                  helperText={errors.finalsSize?.message}
                ></TextField>
              )}
            />
          </Grid>
          <Grid p={3} pb={0} container size={12}>
            <Controller
              name="splitClubs"
              control={control}
              render={({ field }) => (
                <FormControl component="fieldset" variant="standard">
                  <FormLabel sx={{ mb: 1 }}>
                    {t("draw.splitClubsHelp")}
                  </FormLabel>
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
                          name="splitClubs"
                        />
                      }
                      label={t("draw.splitClubs")}
                      sx={{ justifyContent: "left", marginLeft: 0 }}
                    />
                    {!!errors.splitClubs && (
                      <FormHelperText error sx={{ marginLeft: "14px" }}>
                        {errors.splitClubs?.message}
                      </FormHelperText>
                    )}
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>
          <Grid p={3} pb={0} container size={12}>
            <Controller
              name="splitFavourites"
              control={control}
              render={({ field }) => (
                <FormControl component="fieldset" variant="standard">
                  <FormLabel sx={{ mb: 1 }}>
                    {t("draw.splitFavouritesHelp")}
                  </FormLabel>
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
                          name="splitFavourites"
                        />
                      }
                      label={t("draw.splitFavourites")}
                      sx={{ justifyContent: "left", marginLeft: 0 }}
                    />
                    {!!errors.splitFavourites && (
                      <FormHelperText error sx={{ marginLeft: "14px" }}>
                        {errors.splitFavourites?.message}
                      </FormHelperText>
                    )}
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>
          <FormHelperText sx={{ pl: 2, pr: 3, mt: 5, fontSize: 12 }}>
            {t("draw.regen.note")}
          </FormHelperText>
        </Grid>
      ) : isRemoveAthletesSectionOpen ? (
        <Grid container>
          <Grid
            mt={2}
            container
            alignItems={"flex-start"}
            justifyContent={"center"}
            size={1}
          >
            <Tooltip title={t("draw.regen.back")}>
              <span>
                <IconButton
                  onClick={() => {
                    setIsRemoveAthletesSectionOpen(false);
                  }}
                  aria-label="back to select action"
                >
                  <KeyboardArrowLeft />
                </IconButton>
              </span>
            </Tooltip>
          </Grid>
          <Grid size={11}>
            <AllUseTable
              type="Atletas"
              data={
                props.bracketInfo === undefined
                  ? undefined
                  : props.bracketInfo?.is_team
                    ? bracketTeamsRows
                    : bracketMembersRows
              }
              count={
                props.bracketInfo === undefined
                  ? 0
                  : props.bracketInfo?.is_team
                    ? (bracketTeamsRows?.length ?? 0)
                    : (bracketMembersRows?.length ?? 0)
              }
              columnsHeaders={
                props.bracketInfo?.is_team
                  ? teamsColumnMapping
                  : membersColumnMapping
              }
              selection
              actions={false}
              userRole={user?.role ?? ""}
              disallowEdit
              disallowDelete
              selectedIds={selectedAthletesToRemove}
              onSelectionChange={setSelectedAthletesToRemove}
            ></AllUseTable>
          </Grid>
        </Grid>
      ) : isAddAthletesSectionOpen ? (
        <Grid container>
          <Grid
            mt={2}
            container
            alignItems={"flex-start"}
            justifyContent={"center"}
            size={1}
          >
            <Tooltip title={t("draw.regen.back")}>
              <span>
                <IconButton
                  onClick={() => {
                    setIsAddAthletesSectionOpen(false);
                  }}
                  aria-label="back to select action"
                >
                  <KeyboardArrowLeft />
                </IconButton>
              </span>
            </Tooltip>
          </Grid>
          <Grid size={11}>
            <AllUseTable
              type="Atletas"
              data={
                props.bracketInfo === undefined
                  ? undefined
                  : props.bracketInfo?.is_team
                    ? bracketTeamsRows
                    : disciplineIndividualsRegistrationsRows
              }
              count={
                props.bracketInfo === undefined
                  ? 0
                  : props.bracketInfo?.is_team
                    ? (bracketTeamsRows?.length ?? 0)
                    : (disciplineIndividualsRegistrationsRows?.length ?? 0)
              }
              columnsHeaders={
                props.bracketInfo?.is_team
                  ? teamsColumnMapping
                  : membersColumnMapping
              }
              selection
              actions={false}
              userRole={user?.role ?? ""}
              disallowEdit
              disallowDelete
              selectedIds={selectedAthletesToAdd}
              onSelectionChange={setSelectedAthletesToAdd}
            ></AllUseTable>
          </Grid>
        </Grid>
      ) : null}
    </InfoBaseModal>
  );
}

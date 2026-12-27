import {
  Checkbox,
  Button,
  Chip,
  CircularProgress,
  DialogActions,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItem,
  ListItemText,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import * as React from "react";
import {
  KeyboardArrowRight,
  KeyboardArrowLeft,
  Person,
} from "@mui/icons-material";
import { eventsHooks, membersHooks, disciplinesHooks } from "../../hooks";
import { useSnackbar } from "notistack";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../access/GlobalAuthProvider";
import { getGraduationFromValue, GraduationsOptions } from "../../config";
import { Disciplines } from "../../openapi";
import AddBaseModal from "../base-modals/AddBaseModal";
import { useTranslation } from "react-i18next";

export default function MembersModal(
  props: Readonly<{
    isModalOpen: boolean;
    handleModalClose: any;
    eventData: any;
    disciplinesData: any;
  }>,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: eventId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const userRole = user?.role;

  const [page, setPage] = useState<number>(0);
  const [checked, setChecked] = React.useState<string[]>([]);
  const { enqueueSnackbar } = useSnackbar();

  const handleToggle = (value: string) => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const [isDisciplineScreenOpen, setIsDisciplineScreenOpen] =
    useState<boolean>(false);
  const [isWeightInputScreenOpen, setIsWeightInputScreenOpen] =
    useState<boolean>(false);
  const [doesNotHaveWeight, setDoesNotHaveWeight] = useState<boolean>(false);
  const [freeClubWeight, setFreeClubWeight] = useState<string>("");
  const [currentMemberId, setCurrentMemberId] = useState<string>("");
  const [disciplinesFree, setDisciplinesFree] = useState<string[]>([]);
  const [isMutationDelayActive, setIsMutationDelayActive] =
    useState<boolean>(false);
  const [possibleCategories, setPossibleCategories] = React.useState<string[]>(
    [],
  );

  const handleBackButtonClick = () => {
    setPage(page - 1);
  };

  const handleNextButtonClick = () => {
    setPage(page + 1);
  };

  const {
    data: membersNotInEventData,
    isLoading: isMembersNotInEventLoading,
    error: membersNotInEventError,
    refetch,
  } = membersHooks.useFetchMembersNotInEvent(
    eventId!,
    page + 1,
    10,
    undefined,
    false,
    props.disciplinesData?.results[0]?.id,
  );

  React.useEffect(() => {
    if (props.isModalOpen) {
      refetch();
    }
  }, [props.isModalOpen, page]);

  const { data: disciplinesFreeData } =
    membersHooks.useFetchDisciplinesnotInMemberData(
      currentMemberId,
      props.eventData?.id,
    );

  React.useEffect(() => {
    if (!disciplinesFreeData) return;

    type UnregisteredModalitiesResponse = Disciplines[];

    const newDisciplines = (
      disciplinesFreeData as unknown as UnregisteredModalitiesResponse
    ).map((modalities) => `${modalities.name}_${modalities.id}`);

    setDisciplinesFree(newDisciplines);
  }, [disciplinesFreeData]);

  React.useEffect(() => {
    const defaultValues: any = { category: false, chosen_category: "" };
    props.disciplinesData?.results.forEach((discipline: any) => {
      defaultValues[`${discipline.name}_${discipline.id}`] = false;
    });

    if (!isDisciplineScreenOpen) {
      reset(defaultValues);
    }
  }, [props.disciplinesData, isDisciplineScreenOpen]);

  const addEventMember = eventsHooks.useAddEventMember();

  const handleIndividualsSubmit = (memberList: string[]) => {
    if (memberList.length === 0) {
      enqueueSnackbar(t("registry.enrol.needAthlete"), {
        variant: "warning",
        anchorOrigin: {
          vertical: "top",
          horizontal: "center",
        },
        autoHideDuration: 5000,
        preventDuplicate: true,
      });
    } else {
      memberList.forEach((member: string) => {
        const memberData = { member_id: member };
        const data = { eventId: props.eventData.id, data: memberData };
        addEventMember.mutate(data);
      });
      setChecked([]);
      props.handleModalClose();
    }
  };

  const handleModalClose = () => {
    setIsDisciplineScreenOpen(false);
    setPage(0);
    setPossibleCategories([]);
    props.handleModalClose();
  };

  const handleModalSubmit = () => {
    if (isDisciplineScreenOpen || isWeightInputScreenOpen) {
      handleSubmit(onSubmit)();
    } else {
      handleIndividualsSubmit(checked);
    }
  };

  const handleDisciplineScreenOpen = () => {
    setIsDisciplineScreenOpen(true);
  };

  const handleDisciplineScreenClose = () => {
    setCurrentMemberId("");
    setIsDisciplineScreenOpen(false);
  };

  const handleWeightInputScreenOpen = () => {
    setIsDisciplineScreenOpen(false);
    setIsWeightInputScreenOpen(true);
    setIsMutationDelayActive(false);
  };

  const handleWeightInputScreenClose = () => {
    setIsWeightInputScreenOpen(false);
  };

  type FormValues = Record<string, boolean>;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>();

  const addDisciplineMember = disciplinesHooks.useAddDisciplineMember();
  const patchMember = membersHooks.usePatchMemberData();

  const onSubmit = async (data: any) => {
    if (
      Object.entries(data)
        .filter(([key]) => key !== "chosen_category")
        .every(([, value]) => value === false) &&
      !isWeightInputScreenOpen
    ) {
      enqueueSnackbar(t("registry.enrol.needDiscipline"), {
        variant: "warning",
        anchorOrigin: {
          vertical: "top",
          horizontal: "center",
        },
        autoHideDuration: 5000,
        preventDuplicate: true,
      });
      return;
      // free dojos must go thought this screen to confirm member weight and change it if needed, since they don't have access to the profile pages
    } else if (
      !isWeightInputScreenOpen &&
      userRole === "free_club" &&
      props.eventData.has_categories
    ) {
      const target: any = membersNotInEventData?.results.find(
        (member) => member.id === currentMemberId,
      );
      const hasWeight = target?.weight !== null;
      setDoesNotHaveWeight(!hasWeight);
      setFreeClubWeight(target?.weight ?? "");
      handleWeightInputScreenOpen();
      return;
    }
    setIsMutationDelayActive(true);

    try {
      if (isWeightInputScreenOpen) {
        const target: any = membersNotInEventData?.results.find(
          (member) => member.id === currentMemberId,
        );
        if (target?.weight !== freeClubWeight) {
          const payload = {
            personId: currentMemberId,
            data: { weight: freeClubWeight },
          };
          await patchMember.mutateAsync(payload);
        }
      }

      const entries = Object.entries(data).filter(([, value]) => value);
      const disciplinesFiltered = entries.filter(
        ([item]) => !["category", "chosen_category"].includes(item),
      );

      const results = await Promise.allSettled(
        disciplinesFiltered.map(([discipline]) => {
          const payload = {
            disciplineId: discipline.split("_")[1],
            data: {
              member_id: currentMemberId,
              event_id: props.eventData.id,
              chosen_category: data.chosen_category,
            },
          };
          return addDisciplineMember.mutateAsync(payload);
        }),
      );

      const hasError = results.some((r) => r.status === "rejected");
      const hasWeightWarning = results.some(
        (r: any) => r.value.status == "info" && !r.value.category_ids,
      );

      const hasMultipleCategories = results.some((r: any) => {
        if (r.value.status == "info" && r.value.category_ids) {
          setPossibleCategories(r.value.category_ids);
          return true;
        }
        return false;
      });

      if (hasMultipleCategories) {
        setValue("category", true);
      } else if (hasWeightWarning) {
        handleWeightInputScreenOpen();
      } else if (hasError) {
        handleDisciplineScreenClose();
        setPossibleCategories([]);
        reset();
      } else {
        setDisciplinesFree([]);
        await refetch();
        setTimeout(() => {
          handleDisciplineScreenClose();
          setIsWeightInputScreenOpen(false);
        }, 500);
        setPossibleCategories([]);
      }

      setIsMutationDelayActive(false);
    } catch {
      setIsMutationDelayActive(false);
      setPossibleCategories([]);
    }
  };

  const getFilteredMembers = (searchQuery: string) => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return membersNotInEventData?.results ?? [];

    return membersNotInEventData?.results.filter((member: any) => {
      return (
        member.full_name.toLowerCase().includes(query) ||
        member.id_number === Number(query)
      );
    });
  };

  const uniqueCategories = [
    ...new Map(
      props.disciplinesData?.results
        ?.flatMap((item: any) => item.categories)
        .map((category: any) => [category.id, category]),
    ).values(),
  ];

  const filteredCategories = uniqueCategories?.filter((item: any) =>
    possibleCategories.includes(item.id),
  );

  return (
    <AddBaseModal
      isModalOpen={props.isModalOpen}
      handleModalClose={handleModalClose}
      title={
        isDisciplineScreenOpen
          ? t("registry.enrol.memberTitle", {
              name:
                membersNotInEventData?.results.find(
                  (member) => member.id === currentMemberId,
                )?.full_name ?? "",
              event: props.eventData?.name,
            })
          : t("registry.enrol.title", { event: props.eventData?.name })
      }
      subheader={
        isDisciplineScreenOpen
          ? t("registry.enrol.pickDisciplines")
          : t("registry.enrol.pickAthletes")
      }
      size={possibleCategories.length > 0 ? "lg" : "md"}
      onSubmit={handleModalSubmit}
      showSubmit={
        isDisciplineScreenOpen ||
        props.disciplinesData?.results.length === 0 ||
        (isWeightInputScreenOpen && userRole !== "free_club")
      }
      showSearch={
        membersNotInEventData?.results.length !== 0 &&
        !isDisciplineScreenOpen &&
        !isWeightInputScreenOpen
      }
      disableSubmit={membersNotInEventData?.results.length === 0}
      actions={() =>
        isDisciplineScreenOpen ||
        isWeightInputScreenOpen ||
        !membersNotInEventData?.count ? null : (
          <DialogActions sx={{ pr: 4, pb: 2 }}>
            <>
              <Typography variant="body1" mr={1} color="textSecondary">
                {t("registry.enrol.page")}
              </Typography>
              <Typography mr={1}>{page + 1}</Typography>
              <Typography variant="body1" mr={1} color="textSecondary">
                {t("registry.enrol.of")}
              </Typography>
              <Typography mr={2}>
                {Math.ceil(membersNotInEventData.count / 10)}
              </Typography>
              <Tooltip title={t("events.categories.previousPage")}>
                <span>
                  <IconButton
                    onClick={handleBackButtonClick}
                    disabled={page === 0}
                    aria-label="previous page"
                  >
                    <KeyboardArrowLeft />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={t("events.categories.nextPage")}>
                <span>
                  <IconButton
                    onClick={handleNextButtonClick}
                    disabled={
                      !membersNotInEventData.count ||
                      membersNotInEventData.count <= (page + 1) * 10
                    }
                    aria-label="next page"
                  >
                    <KeyboardArrowRight />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          </DialogActions>
        )
      }
    >
      {(searchQuery) => {
        const filteredMembers = getFilteredMembers(searchQuery);

        return (
          <Grid sx={{ pb: 0 }}>
            {isDisciplineScreenOpen ? (
              <Grid container size={12}>
                <Grid ml={3} size={1}>
                  <Tooltip title={t("draw.regen.back")}>
                    <span>
                      <IconButton
                        onClick={() => {
                          setCurrentMemberId("");
                          handleDisciplineScreenClose();
                        }}
                        aria-label="back to member viwer"
                      >
                        <KeyboardArrowLeft />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Grid>
                <Grid size={10}>
                  <Typography m={1} mb={2}>
                    {t(
                      props.eventData.has_categories
                        ? "registry.enrol.introMany"
                        : "registry.enrol.introOne",
                    )}
                  </Typography>
                </Grid>
                {disciplinesFree.length !== 0 && !isMutationDelayActive ? (
                  Object.keys(control._defaultValues)
                    .filter((fieldName) => disciplinesFree?.includes(fieldName))
                    .map((fieldName) => (
                      <Grid
                        key={fieldName}
                        size={12}
                        container
                        sx={{ p: 1 }}
                        justifyContent="center"
                      >
                        <Controller
                          name={fieldName}
                          control={control}
                          render={({ field }) => (
                            <FormControl
                              component="fieldset"
                              variant="standard"
                              error={!!errors[fieldName]}
                            >
                              <Stack spacing={1}>
                                <FormControlLabel
                                  labelPlacement="start"
                                  control={
                                    <Switch
                                      {...field}
                                      checked={field.value}
                                      onChange={(e) => {
                                        field.onChange(e.target.checked);
                                        // if (e.target.checked) {
                                        //   // turn all OFF, then only this one ON
                                        //   Object.keys(
                                        //     control._defaultValues
                                        //   ).forEach((name) => {
                                        //     // all defaultValues are set to False if the currernt field is not the one being clicked on
                                        //     setValue(name, name === fieldName, {
                                        //       shouldValidate: true,
                                        //       shouldDirty: true,
                                        //     });
                                        //   });
                                        // } else {
                                        //   // allow turning everything off if you want
                                        //   field.onChange(false);
                                        // }
                                      }}
                                      name={fieldName}
                                    />
                                  }
                                  label={fieldName.split("_")[0]}
                                  sx={{
                                    justifyContent: "center",
                                    marginLeft: 0,
                                  }}
                                />
                                {!!errors[fieldName] && (
                                  <FormHelperText
                                    error
                                    sx={{ marginLeft: "14px" }}
                                  >
                                    {errors[fieldName].message}
                                  </FormHelperText>
                                )}
                              </Stack>
                            </FormControl>
                          )}
                        />
                      </Grid>
                    ))
                ) : (
                  <Grid my={3} container justifyContent="center" size={12}>
                    <CircularProgress />
                  </Grid>
                )}

                {watch("category") && !isMutationDelayActive ? (
                  <Grid p={2} container size={12}>
                    <FormHelperText sx={{ p: 2, pt: 0 }} error>
                      {t("registry.enrol.chooseCategory")}
                    </FormHelperText>
                    <Controller
                      name="chosen_category"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          color="warning"
                          variant={"outlined"}
                          label={t("draw.category")}
                          fullWidth
                          select
                          required
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                          }}
                          error={true}
                        >
                          {filteredCategories?.length === 0 ? (
                            <MenuItem disabled>{t("draw.noOptions")}</MenuItem>
                          ) : (
                            <MenuItem sx={{ color: "lightgrey" }} value="">
                              {t("draw.select")}
                            </MenuItem>
                          )}
                          {filteredCategories?.map((item: any, index: any) => (
                            <MenuItem key={index} value={item.id}>
                              <Grid
                                container
                                spacing={2}
                                py={1}
                                px={3}
                                alignContent="center"
                              >
                                <Typography mr={2}>
                                  {item.name}{" "}
                                  {t(`members.genders.${item.gender}`, {
                                    defaultValue: item.gender,
                                  })}
                                </Typography>

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.minAge", {
                                    value: item.min_age ?? "N/A",
                                  })}
                                />

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.maxAge", {
                                    value: item.max_age ?? "N/A",
                                  })}
                                />

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.minRank", {
                                    value:
                                      getGraduationFromValue(
                                        Number(item.min_grad),
                                      ) ?? "N/A",
                                  })}
                                />

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.maxRank", {
                                    value:
                                      getGraduationFromValue(
                                        Number(item.max_grad),
                                      ) ?? "N/A",
                                  })}
                                />

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.minWeight", {
                                    value: item.min_weight
                                      ? `${item.min_weight} Kg`
                                      : "N/A",
                                  })}
                                />

                                <Chip
                                  size="small"
                                  label={t("registry.enrol.maxWeight", {
                                    value: item.max_weight
                                      ? `${item.max_weight} Kg`
                                      : "N/A",
                                  })}
                                />

                                {item.max_athletes && (
                                  <Chip
                                    size="small"
                                    label={t("registry.enrol.maxAthletes", {
                                      value: item.max_athletes,
                                    })}
                                  />
                                )}
                              </Grid>
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    ></Controller>
                  </Grid>
                ) : null}
                {props.eventData.has_categories ? (
                  <Typography variant="body2" p={1} py={2}>
                    {t("registry.enrol.autoCategory")} <br />
                    {t("registry.enrol.autoChecks")}
                  </Typography>
                ) : (
                  <Typography variant="body2" p={1} py={2}>
                    {t("registry.enrol.oneDiscipline")}
                  </Typography>
                )}
              </Grid>
            ) : isWeightInputScreenOpen ? (
              isMutationDelayActive ? (
                <Grid my={5} justifyContent="center" size={12}>
                  <CircularProgress />
                </Grid>
              ) : (
                <Grid container size={12}>
                  <Grid size={1}>
                    <Tooltip title={t("draw.regen.back")}>
                      <span>
                        <IconButton
                          onClick={() => {
                            handleWeightInputScreenClose();
                            handleDisciplineScreenOpen();
                          }}
                          aria-label="back to disciplines viwer"
                        >
                          <KeyboardArrowLeft />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Grid>
                  <Grid size={11}>
                    <Typography m={1} mb={3}>
                      {t(
                        userRole !== "free_club"
                          ? "registry.enrol.weightRequired"
                          : doesNotHaveWeight
                            ? "registry.enrol.weightMissing"
                            : "registry.enrol.weightPresent",
                      )}
                      <br />
                      {userRole === "free_club"
                        ? doesNotHaveWeight
                          ? t("registry.enrol.enterWeight")
                          : t("registry.enrol.confirmWeight")
                        : t("registry.enrol.goWeight")}
                    </Typography>
                  </Grid>
                  <Grid p={2} size={12} container justifyContent="center">
                    {userRole === "free_club" ? (
                      <Grid
                        container
                        justifyContent="space-evenly"
                        alignItems="center"
                        size={12}
                      >
                        <TextField
                          color="warning"
                          variant={"outlined"}
                          label={t("draw.columns.weight")}
                          required
                          value={freeClubWeight}
                          onChange={(e) => {
                            setFreeClubWeight(e.target.value);
                          }}
                        />
                        <Button
                          variant="contained"
                          color="success"
                          onClick={() => handleSubmit(onSubmit)()}
                        >
                          {t("registry.enrol.proceed")}
                        </Button>
                      </Grid>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={() => {
                          navigate(
                            `/members/${currentMemberId}/?edit_field=weight&event_id=${props.eventData.id}&section=personal_info`,
                          );
                        }}
                      >
                        {t("registry.enrol.goAthlete")}
                      </Button>
                    )}
                  </Grid>
                </Grid>
              )
            ) : (
              <List>
                {isMembersNotInEventLoading ? (
                  <Grid
                    my={5}
                    height={100}
                    justifyContent="center"
                    size={12}
                    width={"100%"}
                  >
                    <CircularProgress />
                  </Grid>
                ) : membersNotInEventError ? (
                  <div>{t("registry.enrol.error")}</div>
                ) : filteredMembers?.length === 0 ? (
                  <Grid
                    container
                    size={12}
                    justifyContent={"center"}
                    py={5}
                    pb={10}
                  >
                    <Typography color="textSecondary">
                      {t("registry.enrol.none")}
                    </Typography>
                  </Grid>
                ) : userRole === "free_club" && searchQuery === "" ? (
                  <Grid container size={12} justifyContent={"center"} pb={2}>
                    <Typography color="textSecondary">
                      {t("registry.enrol.freePlan")}
                    </Typography>
                  </Grid>
                ) : (
                  filteredMembers?.map((member: any, index: number) => (
                    <ListItem
                      key={index}
                      disablePadding
                      secondaryAction={
                        props.disciplinesData?.count === 0 ? (
                          <label>
                            <Checkbox
                              edge="end"
                              onChange={() => handleToggle(member.id)}
                              checked={checked.includes(member.id)}
                              slotProps={{
                                input: {
                                  "aria-labelledby": `checkbox-list-secondary-label-${member.full_name}-${index}`,
                                },
                              }}
                            />
                          </label>
                        ) : (
                          <Tooltip title={t("registry.enrol.selectDiscipline")}>
                            <span>
                              <IconButton
                                onClick={() => {
                                  setCurrentMemberId(member.id);
                                  handleDisciplineScreenOpen();
                                }}
                                aria-label="go to disciplines selection"
                              >
                                <KeyboardArrowRight color="success" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        )
                      }
                    >
                      <ListItemButton
                        key={index}
                        onClick={() => {
                          if (props.disciplinesData?.count === 0) {
                            handleToggle(member.id);
                          } else {
                            setCurrentMemberId(member.id);
                            handleDisciplineScreenOpen();
                          }
                        }}
                      >
                        <ListItemIcon>
                          <Person />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${member.full_name}`}
                          secondary={
                            <Grid container spacing={2} mt={1}>
                              <Chip
                                size="small"
                                label={t(`members.genders.${member.gender}`, {
                                  defaultValue: member.gender,
                                })}
                              ></Chip>
                              <Chip
                                size="small"
                                label={t("registry.enrol.age", {
                                  age: member.age,
                                })}
                              ></Chip>
                              <Chip
                                size="small"
                                label={
                                  GraduationsOptions.find(
                                    (item) =>
                                      item.value === Number(member.graduation),
                                  )?.label
                                }
                              ></Chip>
                              <Chip
                                size="small"
                                label={t("registry.enrol.weight", {
                                  value: member.weight
                                    ? `${member.weight} Kg`
                                    : "N/A",
                                })}
                              ></Chip>
                            </Grid>
                          }
                        />
                      </ListItemButton>
                      <Divider />
                    </ListItem>
                  ))
                )}
              </List>
            )}
          </Grid>
        );
      }}
    </AddBaseModal>
  );
}

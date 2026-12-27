import { useAuth } from "../../access/GlobalAuthProvider";
import {
  Grid,
  Button,
  MenuItem,
  TextField,
  Stack,
  FormHelperText,
  FormControlLabel,
  Switch,
  Tooltip,
  ListItemButton,
  IconButton,
  Box,
  CircularProgress,
  Chip,
  InputAdornment,
  Typography,
  Paper,
  Divider,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import {
  Add,
  Category,
  Clear,
  Delete,
  SportsMartialArts,
} from "@mui/icons-material";
import { useEffect, useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EncounterOptions, SeasonOptions } from "../../config";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import FormCard from "../../dashboard/FormCard";
import FormAccordion from "../../dashboard/FormAccordion";
import { eventsHooks, disciplinesHooks, categoriesHooks } from "../../hooks";
import DataTable from "../../components/Table/DataTable";
import { useTableActions } from "../../components/Table/useTableActions";
import CategoryInfoModal from "../../components/Categories/CategoryInfoModal";
import BooleanStatusChip from "../../components/BooleanStatusChip";
import CategoriesModal from "../../components/Categories/CategoriesModal";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { callNotiStack } from "../../utils/utils";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { parsePrice } from "../../utils/price";
import "dayjs/locale/en";
import "dayjs/locale/pt";

export default function NewEventPage() {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en" : "pt";
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [isCategoriesExpanded, setIsCategoriesExpanded] =
    useState<boolean>(true);
  const [discipline, setDiscipline] = useState<string>("");
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [disciplineWarning, setDisciplineWarning] = useState<boolean>(false);
  const [viewedCategoryId, setViewedCategoryId] = useState<string>("");
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [searchParams] = useSearchParams();

  const predifinedDate = searchParams.get("date") || "";

  const [selectedDisciplineForCategory, setSelectedDisciplineForCategory] =
    useState<string>("");
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] =
    useState<boolean>(false);
  const [disciplineCategories, setDisciplineCategories] = useState<any>([]);
  type DisciplineOption = {
    discipline: string;
    is_coach: boolean;
    is_team: boolean;
    fee: string;
  };

  const [disciplineFee, setDisciplineFee] = useState<string>("");
  const [eventFee, setEventFee] = useState<string>("");

  const priceFieldProps = (value: string) => ({
    color: "warning" as const,
    fullWidth: true,
    value,
    error: parsePrice(value) === null,
    helperText:
      parsePrice(value) === null ? t("events.form.priceInvalid") : null,
    slotProps: {
      htmlInput: { inputMode: "decimal" as const },
      input: {
        endAdornment: <InputAdornment position="end">€</InputAdornment>,
      },
    },
  });

  const [disciplineOptions, setDisciplineOptions] = useState<
    DisciplineOption[]
  >([]);

  const handleCategoriesModalOpen = () => {
    setIsCategoriesModalOpen(true);
  };

  const handleCategoriesModalClose = () => {
    setIsCategoriesModalOpen(false);
  };

  const handleRemove = (item: string) => {
    const indexToRemove = disciplines.indexOf(item);
    const indexToRemove2 = disciplineCategories.findIndex(
      (obj: any) => obj.discipline === item,
    );
    const indexToRemove3 = disciplineOptions.findIndex(
      (obj: any) => obj.discipline === item,
    );

    const newDisciplines = [...disciplines];
    const newDisciplineCategories = [...disciplineCategories];
    const newDisciplineOptions = [...disciplineOptions];

    if (indexToRemove > -1) {
      newDisciplines.splice(indexToRemove, 1);
    }
    if (indexToRemove2 > -1) {
      newDisciplineCategories.splice(indexToRemove2, 1);
    }

    if (indexToRemove3 > -1) {
      newDisciplineOptions.splice(indexToRemove3, 1);
    }

    setDisciplines(newDisciplines);
    setDisciplineCategories(newDisciplineCategories);
    setDisciplineOptions(newDisciplineOptions);
    if (item === selectedDisciplineForCategory) {
      setSelectedDisciplineForCategory("");
    }
  };

  const createEvent = eventsHooks.useCreateEvent();
  const createDiscipline = disciplinesHooks.useCreateDiscipline();
  const [isTeam, setIsTeam] = useState<boolean | undefined>(undefined);
  const { data: categoriesData, isLoading: isCategoriesLoading } =
    categoriesHooks.useFetchCategoriesData(1, 100);
  const addDisciplineCategory = disciplinesHooks.useAddDisciplineCategory();

  // Memoize `rows` to compute only when `categories` changes
  const categoryRows = useMemo(() => {
    const currentIds = disciplineCategories.find(
      (item: any) => item.discipline === selectedDisciplineForCategory,
    );
    return categoriesData?.results
      .filter((category) =>
        currentIds?.categories.includes(String(category.id)),
      )
      .map((category) => ({
        id: category.id,
        name: category.name,
        gender: t(`members.genders.${category.gender}`, {
          defaultValue: category.gender,
        }),
        has_age: <BooleanStatusChip enabled={category.has_age === "Sim"} />,
        has_grad: <BooleanStatusChip enabled={category.has_grad === "Sim"} />,
        has_weight: (
          <BooleanStatusChip enabled={category.has_weight === "Sim"} />
        ),
        max_athletes: (
          <BooleanStatusChip enabled={category.max_athletes !== null} />
        ),
      }));
  }, [categoriesData, selectedDisciplineForCategory, disciplineCategories, t]);

  type EventMetadataForm = {
    name: string;
    location: string;
    season: string;
    start_registration: undefined;
    end_registration: undefined;
    retifications_deadline: undefined;
    description: string;
    custody: string;
    email_contact: string;
    contact: string;
    encounter_type: string;
    has_registrations: boolean;
    has_categories: boolean;
    is_team: boolean;
    is_coach: boolean;
    event_date: string | undefined;
  };

  const {
    control: eventMetadataControl,
    handleSubmit,
    setError,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<EventMetadataForm>({
    defaultValues: {
      name: "",
      location: "",
      season: "",
      start_registration: undefined,
      end_registration: undefined,
      retifications_deadline: undefined,
      event_date: undefined,
      description: "",
      custody: "",
      email_contact: "",
      contact: "",
      encounter_type: "",
      has_registrations: true,
      has_categories: true,
      is_team: false,
      is_coach: false,
    },
  });

  useEffect(() => {
    if (predifinedDate !== "") {
      setValue("event_date", predifinedDate);
      callNotiStack(
        enqueueSnackbar,
        t("events.form.predefinedDate"),
        "success",
        3000,
      );
    }
  }, [predifinedDate, t]);

  // Only events that take registrations directly have their own price
  const showEventPrice =
    watch("has_registrations") &&
    !watch("has_categories") &&
    disciplines.length === 0;

  const onSubmit = async (data: any) => {
    // A discipline or price typed but not added with "+" would be lost
    if (discipline !== "" || disciplineFee !== "") {
      callNotiStack(
        enqueueSnackbar,
        t("events.form.disciplineNotAdded"),
        "warning",
        5000,
      );
      return;
    }

    // The event price only applies while its field is shown
    const fee = showEventPrice ? parsePrice(eventFee) : "0";
    if (fee === null) return;

    setLoading(true);
    const formData = {
      name: data.name,
      location: data.location,
      season: data.season,
      start_registration: data.start_registration,
      end_registration: data.end_registration,
      retifications_deadline: data.retifications_deadline,
      event_date: data.event_date,
      description: data.description,
      custody: data.custody,
      email_contact: data.email_contact,
      contact: data.contact === "" ? null : data.contact,
      encounter: data.encounter,
      encounter_type: data.encounter_type,
      has_registrations: data.has_registrations,
      has_categories: data.has_categories,
      fee,
    };

    const eventResponse = await createEvent.mutateAsync(formData, {
      onSuccess: () => {
        if (discipline.length === 0) {
          navigate("/events/");
          queryClient.refetchQueries({ queryKey: ["events"] });
        }
      },
      onError: (data: any) => {
        const errorData = data.response?.data || {};

        type Fields =
          | "name"
          | "location"
          | "season"
          | "event_date"
          | "contact"
          | "email_contact"
          | "start_registration"
          | "end_registration"
          | "retifications_deadline";

        const fields: Fields[] = [
          "name",
          "location",
          "season",
          "event_date",
          "contact",
          "email_contact",
          "start_registration",
          "end_registration",
          "retifications_deadline",
        ];

        fields.forEach((field) => {
          if (errorData[field]?.[0]) {
            setError(field, { message: errorData[field][0] });
          }
        });

        const dateFields: Fields[] = [
          "start_registration",
          "end_registration",
          "retifications_deadline",
        ];

        if (errorData.non_field_errors?.[0]) {
          const nonFieldMessage = errorData.non_field_errors[0];
          dateFields.forEach((field) => {
            if (formData[field] === undefined) {
              setError(field, { message: nonFieldMessage });
            }
          });
        }

        if (errorData.id?.[0]) {
          const sameIdMessage = errorData.id[0];
          setError("name", { message: sameIdMessage });
          setError("season", { message: sameIdMessage });
        }
        setLoading(false);
      },
      onSettled: () => {
        if (discipline.length === 0) {
          setLoading(false);
        }
      },
    });

    const eventId = eventResponse.id;

    const disciplineResponses = await Promise.all(
      disciplines.map((discipline) => {
        const options = disciplineOptions.find(
          (obj: any) => obj.discipline === discipline,
        );

        return createDiscipline.mutateAsync(
          {
            data: {
              event: eventId,
              name: discipline,
              is_coach: options?.is_coach,
              is_team: options?.is_team,
              fee: options?.fee,
            },
          },
          {
            onSuccess: () => {
              if (!data.has_categories) {
                navigate("/events/");
                queryClient.refetchQueries({ queryKey: ["events"] });
              }
            },
          },
        );
      }),
    );

    // Coaches, and events without categories, have nothing to attach
    const withCategories = disciplineResponses
      .map((discipline) => ({
        id: String(discipline.id),
        categories: getCategoryIds(discipline.name),
      }))
      .filter((discipline) => discipline.categories.length > 0);

    const finish = () => {
      navigate("/events/");
      queryClient.refetchQueries({ queryKey: ["events"] });
    };

    if (withCategories.length === 0) finish();

    withCategories.forEach((discipline) => {
      addDisciplineCategory.mutate(
        {
          disciplineId: discipline.id,
          data: { category_ids: discipline.categories as any },
        },
        { onSuccess: finish },
      );
    });
    setLoading(false);
  };

  const hasTegistrations = watch("has_registrations");

  useEffect(() => {
    if (hasTegistrations) {
      setExpanded(true);
    }
  }, [hasTegistrations]);

  const handleAddDiscipline = () => {
    if (discipline === "") {
      setDisciplineWarning(true);
      return;
    }

    // prices and options are looked up by name
    if (disciplines.includes(discipline)) {
      callNotiStack(
        enqueueSnackbar,
        t("events.form.disciplineDuplicate"),
        "warning",
        5000,
      );
      return;
    }

    const fee = parsePrice(disciplineFee);
    if (fee === null) return;

    const isCoach = getValues("is_coach");
    const isTeam = getValues("is_team");

    setDisciplines((prev) => [...prev, discipline]);

    setDisciplineOptions((prev) => [
      ...prev,
      {
        discipline,
        is_coach: isCoach,
        is_team: isTeam,
        fee,
      },
    ]);

    // Now it's safe to reset
    setValue("is_coach", false);
    setValue("is_team", false);
    setDiscipline("");
    setDisciplineFee("");
  };

  const disciplineSwitches = [
    {
      name: "is_coach" as const,
      label: t("events.form.coaches"),
      help: t("events.form.coachDisciplineHelp"),
      enabled: t("events.form.coachOnly"),
    },
    {
      name: "is_team" as const,
      label: t("events.form.teams"),
      help: t("events.form.teamDisciplineHelp"),
      enabled: t("events.form.teamsOnly"),
    },
  ];

  // Enter anywhere in the new discipline column adds it, instead of submitting the event
  const handleDisciplineKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    handleAddDiscipline();
  };

  const categoryDisciplines = disciplines.filter(
    (name) => name.toLowerCase() !== "treinadores",
  );

  const getCategoryIds = (name: string): string[] =>
    disciplineCategories.find((item: any) => item.discipline === name)
      ?.categories ?? [];

  const handleSelectDiscipline = (name: string) => {
    setSelectedDisciplineForCategory(name);
    const options = disciplineOptions.find((item) => item.discipline === name);
    setIsTeam(Boolean(options?.is_team));
  };

  // categoryIds are kept as text, the rows' ids are numbers
  const handleRemoveCategory = (categoryId: number) => {
    setDisciplineCategories((prev: any[]) =>
      prev.map((item) =>
        item.discipline === selectedDisciplineForCategory
          ? {
              ...item,
              categories: item.categories.filter(
                (id: string) => id !== String(categoryId),
              ),
            }
          : item,
      ),
    );
  };

  const actions = useTableActions<{ id: number }>();
  const categoryActions = [
    actions.view((category) => {
      setViewedCategoryId(String(category.id));
      setIsInfoModalOpen(true);
    }),
    ...(["main_admin", "subed_club"].includes(userRole)
      ? [actions.remove((category) => handleRemoveCategory(category.id!))]
      : []),
  ];

  const columnMaping = [
    { key: "name", label: t("events.categories.name") },
    { key: "gender", label: t("events.categories.gender") },
    { key: "has_age", label: t("events.categories.ageLimit") },
    { key: "has_grad", label: t("events.categories.rankLimit") },
    { key: "has_weight", label: t("events.categories.weightLimit") },
    { key: "max_athletes", label: t("events.categories.teamLimit") },
  ];

  useEffect(() => {
    const handleKeyDown = (event: any) => {
      if (event.key === "Enter") {
        event.preventDefault();
        document.getElementById("add_event_button")?.click();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (discipline.toLowerCase() === "treinadores") {
      setValue("is_coach", true);
    }
  }, [discipline, setValue]);

  return (
    <>
      <PageInfoCard
        description={<>{t("events.form.description")}</>}
        title={t("events.form.title")}
      ></PageInfoCard>
      <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }}>
        <FormCard title={t("events.form.typeSection")}>
          <Grid container spacing={3} size={12} p={2} alignItems="stretch">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={3} px={2}>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {t("events.form.encounterType")}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t("events.form.encounterTypeHint")}
                  </Typography>
                </Box>
                <Controller
                  name="encounter_type"
                  control={eventMetadataControl}
                  render={({ field }) => (
                    <TextField
                      color="warning"
                      variant={"outlined"}
                      label={t("events.form.encounterType")}
                      sx={{
                        "& .MuiSelect-icon": {
                          left: "auto",
                          right: 40, // move arrow to the left
                        },
                        // "& .MuiSelect-select": {
                        //   paddingLeft: "40px", // avoid text overlapping the icon
                        // },
                        "& .MuiInputBase-root.Mui-disabled": {
                          cursor: "not-allowed",
                        },
                        "& .MuiSelect-select.Mui-disabled": {
                          cursor: "not-allowed",
                          display: "flex",
                          alignItems: "center",
                        },
                        "& .MuiSelect-select:empty.Mui-disabled::before": {
                          cursor: "not-allowed",
                        },
                        "& .Mui-disabled": {
                          pointerEvents: "auto",
                        },
                      }}
                      fullWidth
                      select
                      // disabled={!isEnabled}
                      required
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                disabled={watch("encounter_type") === ""}
                                onClick={() => setValue("encounter_type", "")}
                                edge="end"
                                aria-label={t("events.form.clearField", {
                                  field: t("events.form.encounterType"),
                                })}
                              >
                                <Clear
                                  color={
                                    watch("encounter_type") === ""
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
                      error={!!errors.encounter_type}
                    >
                      <MenuItem sx={{ color: "lightgrey" }} value="None">
                        {t("events.form.noSelection")}
                      </MenuItem>
                      {EncounterOptions.map((item, index) => (
                        <MenuItem key={index} value={item.value}>
                          {t(`events.types.${item.value}`)}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "action.hover",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {t("events.form.registrationOptions")}
                </Typography>

                <Stack divider={<Divider />} spacing={1.5}>
                  <Controller
                    name="has_registrations"
                    control={eventMetadataControl}
                    render={({ field }) => (
                      <FormControlLabel
                        labelPlacement="start"
                        sx={{ m: 0, justifyContent: "space-between" }}
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              setExpanded((prev) => !prev);
                            }}
                          />
                        }
                        label={
                          <Box pr={2}>
                            <Typography variant="body2" fontWeight={600}>
                              {t("events.form.registrations")}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {field.value
                                ? t("events.form.registrationsDetails")
                                : t("events.form.registrationsHelp")}
                            </Typography>
                          </Box>
                        }
                      />
                    )}
                  />
                  <Controller
                    name="has_categories"
                    control={eventMetadataControl}
                    render={({ field }) => (
                      <FormControlLabel
                        labelPlacement="start"
                        sx={{ m: 0, justifyContent: "space-between" }}
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              setIsCategoriesExpanded(e.target.checked);
                            }}
                          />
                        }
                        label={
                          <Box pr={2}>
                            <Typography variant="body2" fontWeight={600}>
                              {t("events.form.categories")}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {t("events.form.categoriesHelp")}
                            </Typography>
                          </Box>
                        }
                      />
                    )}
                  />
                </Stack>

                {showEventPrice && (
                  <TextField
                    label={t("events.form.eventPrice")}
                    {...priceFieldProps(eventFee)}
                    onChange={(e) => setEventFee(e.target.value)}
                    sx={{ bgcolor: "action.hover", borderRadius: 4, mt: 2 }}
                  />
                )}
              </Paper>
            </Grid>
          </Grid>
        </FormCard>
        <FormCard title={t("events.form.generalSection")}>
          <Grid container spacing={2} m={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="name"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.name")}
                    fullWidth
                    required
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("name") === ""}
                              onClick={() => setValue("name", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.name"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("name") === "" ? "disabled" : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="location"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.location")}
                    fullWidth
                    required
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("location") === ""}
                              onClick={() => setValue("location", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.location"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("location") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.location}
                    helperText={errors.location?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="season"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    sx={{
                      "& .MuiSelect-icon": {
                        left: "auto",
                        right: 40, // move arrow to the left
                      },
                      // "& .MuiSelect-select": {
                      //   paddingLeft: "40px", // avoid text overlapping the icon
                      // },
                    }}
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.season")}
                    type="number"
                    slotProps={{
                      htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("season") === ""}
                              onClick={() => setValue("season", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.season"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("season") === "" ? "disabled" : "error"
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
                    }}
                    error={!!errors.season}
                    helperText={errors.season?.message}
                  >
                    <MenuItem sx={{ color: "lightgrey" }} value="None">
                      {t("events.form.noSelection")}
                    </MenuItem>
                    {SeasonOptions.map((item, index) => (
                      <MenuItem key={index} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="event_date"
                control={eventMetadataControl}
                render={({ field }) => (
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale={dateLocale}
                  >
                    <DatePicker
                      {...field}
                      format="YYYY-MM-DD"
                      label={t("events.form.eventDate")}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      value={field.value ? dayjs(field.value) : null}
                      enableAccessibleFieldDOMStructure={false}
                      slots={{ textField: TextField }}
                      slotProps={{
                        field: {
                          clearable: true,
                        },
                        textField: {
                          fullWidth: true,
                          error: !!errors?.event_date,
                          helperText: errors?.event_date?.message || "",
                        },
                      }}
                    />
                  </LocalizationProvider>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="description"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.descriptionLabel")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("description") === ""}
                              onClick={() => setValue("description", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.descriptionLabel"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("description") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="custody"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.organizer")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("custody") === ""}
                              onClick={() => setValue("custody", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.organizer"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("custody") === "" ? "disabled" : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.custody}
                    helperText={errors.custody?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="email_contact"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.form.email")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("email_contact") === ""}
                              onClick={() => setValue("email_contact", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.email"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("email_contact") === ""
                                    ? "disabled"
                                    : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.email_contact}
                    helperText={errors.email_contact?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="contact"
                control={eventMetadataControl}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    type="number"
                    label={t("events.form.phone")}
                    fullWidth
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("contact") === ""}
                              onClick={() => setValue("contact", "")}
                              edge="end"
                              aria-label={t("events.form.clearField", {
                                field: t("events.form.phone"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("contact") === "" ? "disabled" : "error"
                                }
                              ></Clear>
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    error={!!errors.contact}
                    helperText={errors.contact?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </FormCard>
        <FormAccordion
          title={t("events.form.dates")}
          expanded={expanded}
          tooltipMessage={t("events.form.datesTooltip")}
        >
          <Grid
            container
            justifyContent={"space-between"}
            size={12}
            spacing={2}
            mx={1}
            my={2}
          >
            <Grid
              container
              justifyContent="center"
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <Controller
                name="start_registration"
                control={eventMetadataControl}
                render={({ field }) => (
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale={dateLocale}
                  >
                    <DatePicker
                      {...field}
                      format="YYYY-MM-DD"
                      label={t("events.form.registrationStart")}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      value={field.value ? dayjs(field.value) : null}
                      slots={{ textField: TextField }}
                      enableAccessibleFieldDOMStructure={false}
                      slotProps={{
                        field: {
                          clearable: true,
                        },
                        textField: {
                          fullWidth: true,
                          error: !!errors?.start_registration,
                          helperText: errors?.start_registration?.message || "",
                        },
                      }}
                    />
                  </LocalizationProvider>
                )}
              />
            </Grid>
            <Grid
              container
              justifyContent="center"
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <Controller
                name="end_registration"
                control={eventMetadataControl}
                render={({ field }) => (
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale={dateLocale}
                  >
                    <DatePicker
                      {...field}
                      format="YYYY-MM-DD"
                      label={t("events.form.registrationEnd")}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      value={field.value ? dayjs(field.value) : null}
                      slots={{ textField: TextField }}
                      enableAccessibleFieldDOMStructure={false}
                      slotProps={{
                        field: {
                          clearable: true,
                        },
                        textField: {
                          fullWidth: true,
                          error: !!errors?.end_registration,
                          helperText: errors?.end_registration?.message || "",
                        },
                      }}
                    />
                  </LocalizationProvider>
                )}
              />
            </Grid>
            <Grid
              container
              justifyContent="center"
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <Controller
                name="retifications_deadline"
                control={eventMetadataControl}
                render={({ field }) => (
                  <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale={dateLocale}
                  >
                    <DatePicker
                      {...field}
                      format="YYYY-MM-DD"
                      label={t("events.form.rectificationDeadline")}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      value={field.value ? dayjs(field.value) : null}
                      slots={{ textField: TextField }}
                      enableAccessibleFieldDOMStructure={false}
                      slotProps={{
                        field: {
                          clearable: true,
                        },
                        textField: {
                          fullWidth: true,
                          error: !!errors?.retifications_deadline,
                          helperText:
                            errors?.retifications_deadline?.message || "",
                        },
                      }}
                    />
                  </LocalizationProvider>
                )}
              />
            </Grid>
          </Grid>
          <FormHelperText sx={{ p: 1, pb: 0, fontSize: 13 }}>
            {t("events.form.rectificationHelp")}
          </FormHelperText>
        </FormAccordion>
        <FormAccordion
          title={t("events.form.disciplines")}
          expanded={expanded}
          tooltipMessage={t("events.form.disciplinesTooltip")}
        >
          <Grid container spacing={3} size={12} p={2} alignItems="stretch">
            <Grid size={{ xs: 12, md: 6 }}>
              <Grid
                container
                spacing={2}
                p={2}
                onKeyDown={handleDisciplineKeyDown}
              >
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {t("events.form.newDiscipline")}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t("events.form.disciplineHelp")}
                  </Typography>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={12}>
                    <TextField
                      color="warning"
                      variant={"outlined"}
                      label={t("events.form.discipline")}
                      fullWidth
                      value={discipline}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                disabled={discipline === ""}
                                onClick={() => setDiscipline("")}
                                edge="end"
                                aria-label={t("events.form.clearField", {
                                  field: t("events.form.discipline"),
                                })}
                              >
                                <Clear
                                  color={
                                    discipline === "" ? "disabled" : "error"
                                  }
                                ></Clear>
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                      onChange={(e) => {
                        setDisciplineWarning(false);
                        setDiscipline(e.target.value);
                      }}
                      error={disciplineWarning}
                      helperText={
                        disciplineWarning
                          ? t("events.form.disciplineRequired")
                          : null
                      }
                    />
                  </Grid>
                  <Grid size={12}>
                    <TextField
                      label={t("events.form.disciplinePrice")}
                      {...priceFieldProps(disciplineFee)}
                      onChange={(e) => setDisciplineFee(e.target.value)}
                    />
                  </Grid>
                </Grid>

                <Stack divider={<Divider />} spacing={1.5} width="100%" mt={2}>
                  {disciplineSwitches.map((option) => (
                    <Controller
                      key={option.name}
                      name={option.name}
                      control={eventMetadataControl}
                      render={({ field }) => (
                        <FormControlLabel
                          labelPlacement="start"
                          sx={{ m: 0, justifyContent: "space-between" }}
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              onChange={(e) => {
                                field.onChange(e.target.checked);
                              }}
                            />
                          }
                          label={
                            <Box pr={2}>
                              <Typography variant="body2" fontWeight={600}>
                                {option.label}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="textSecondary"
                              >
                                {field.value ? option.enabled : option.help}
                              </Typography>
                            </Box>
                          }
                        />
                      )}
                    />
                  ))}
                </Stack>
                <Grid container justifyContent="flex-end" mt={1} size={12}>
                  <Button
                    variant="outlined"
                    color="success"
                    startIcon={<Add />}
                    onClick={handleAddDiscipline}
                  >
                    {t("events.form.addDiscipline")}
                  </Button>
                </Grid>
              </Grid>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "action.hover",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {t("events.form.addedDisciplines")} ({disciplines.length})
                </Typography>

                {disciplines.length === 0 ? (
                  <Stack
                    flex={1}
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    py={4}
                    color="text.disabled"
                    textAlign="center"
                  >
                    <SportsMartialArts fontSize="large" />
                    <Typography variant="body2">
                      {t("events.form.noDisciplines")}
                    </Typography>
                  </Stack>
                ) : (
                  disciplines.map((name) => {
                    const options = disciplineOptions.find(
                      (opt) => opt.discipline === name,
                    );
                    return (
                      <Paper
                        key={name}
                        variant="outlined"
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          px: 2,
                          py: 1.5,
                          borderRadius: 2,
                        }}
                      >
                        <SportsMartialArts color="action" />
                        <Box flex={1} minWidth={0}>
                          <Typography fontWeight={600} noWrap>
                            {name}
                          </Typography>
                          <Stack direction="row" spacing={1} mt={0.5}>
                            {options?.is_coach && (
                              <Chip
                                color="success"
                                size="small"
                                label={t("events.form.coaches")}
                              />
                            )}
                            {options?.is_team && (
                              <Chip
                                color="success"
                                size="small"
                                label={t("events.form.teams")}
                              />
                            )}
                          </Stack>
                        </Box>
                        <Typography fontWeight="bold" whiteSpace="nowrap">
                          {options?.fee.replace(".", ",")} €
                        </Typography>
                        <Tooltip title={t("events.form.removeDiscipline")}>
                          <IconButton
                            aria-label={t("events.form.removeDiscipline")}
                            onClick={() => handleRemove(name)}
                          >
                            <Delete color="error" />
                          </IconButton>
                        </Tooltip>
                      </Paper>
                    );
                  })
                )}
              </Paper>
            </Grid>
          </Grid>
        </FormAccordion>
        <FormAccordion
          title={t("events.form.categoriesSection")}
          expanded={isCategoriesExpanded}
          tooltipMessage={t("events.form.categoriesTooltip")}
        >
          <Grid container spacing={3} size={12} p={2} alignItems="stretch">
            <Grid size={{ xs: 12, md: 4 }} p={2}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {t("events.form.disciplines")}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {categoryDisciplines.length === 0
                      ? t("events.form.addDisciplinesHint")
                      : t("events.form.categoriesPick")}
                  </Typography>
                </Box>

                {categoryDisciplines.map((name) => {
                  const selected = name === selectedDisciplineForCategory;
                  return (
                    <ListItemButton
                      key={name}
                      selected={selected}
                      onClick={() => handleSelectDiscipline(name)}
                      sx={{
                        flexGrow: 0,
                        gap: 2,
                        border: 1,
                        borderRadius: 2,
                        borderColor: selected ? "success.main" : "divider",
                      }}
                    >
                      <SportsMartialArts
                        color={selected ? "success" : "action"}
                      />
                      <Box minWidth={0}>
                        <Typography fontWeight={600} noWrap>
                          {name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {t("events.form.categoryCount", {
                            count: getCategoryIds(name).length,
                          })}
                        </Typography>
                      </Box>
                    </ListItemButton>
                  );
                })}

                <Box display="flex" justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    color="success"
                    startIcon={<Add />}
                    onClick={handleCategoriesModalOpen}
                    disabled={selectedDisciplineForCategory === ""}
                  >
                    {t("events.form.addCategories")}
                  </Button>
                </Box>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "action.hover",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  {selectedDisciplineForCategory === ""
                    ? t("events.form.categoriesSection")
                    : t("events.form.categoriesFor", {
                        name: selectedDisciplineForCategory,
                      })}
                </Typography>

                {isCategoriesLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <CircularProgress />
                  </Box>
                ) : selectedDisciplineForCategory === "" ? (
                  <Stack
                    flex={1}
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    py={4}
                    color="text.disabled"
                    textAlign="center"
                  >
                    <Category fontSize="large" />
                    <Typography variant="body2">
                      {t("events.form.selectDiscipline")}
                    </Typography>
                  </Stack>
                ) : (
                  <DataTable
                    key={selectedDisciplineForCategory}
                    rows={(categoryRows ?? []) as any}
                    columns={columnMaping}
                    actions={categoryActions}
                    showAllRows
                  />
                )}
              </Paper>
            </Grid>
          </Grid>
        </FormAccordion>
        <Grid mt={2} justifyContent="flex-end" spacing={2} container size={12}>
          <Button
            id="add_event_button"
            variant="contained"
            color={"success"}
            type={"submit"}
            loading={loading}
            loadingPosition="start"
            onClick={() => {
              handleSubmit(onSubmit)();
            }}
          >
            {t("events.form.submit")}
          </Button>
          <Button
            variant="outlined"
            type={"submit"}
            onClick={() => {
              navigate("/events/");
            }}
          >
            {t("events.form.back")}
          </Button>
        </Grid>
        <CategoriesModal
          handleModalClose={handleCategoriesModalClose}
          isModalOpen={isCategoriesModalOpen}
          disciplineData={selectedDisciplineForCategory}
          disciplineCategories={disciplineCategories}
          isTeam={isTeam}
          setDisciplineCategories={setDisciplineCategories}
        ></CategoriesModal>
        <CategoryInfoModal
          isModalOpen={isInfoModalOpen}
          handleModalClose={() => setIsInfoModalOpen(false)}
          categoryId={viewedCategoryId}
        ></CategoryInfoModal>
      </Grid>
    </>
  );
}

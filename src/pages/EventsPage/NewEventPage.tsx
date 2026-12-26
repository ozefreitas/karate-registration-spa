import { useAuth } from "../../access/GlobalAuthProvider";
import {
  Grid,
  Button,
  MenuItem,
  TextField,
  FormControl,
  FormLabel,
  Stack,
  FormHelperText,
  FormControlLabel,
  Switch,
  Tooltip,
  List,
  ListItem,
  ListItemButton,
  IconButton,
  ListItemIcon,
  Box,
  CircularProgress,
  Chip,
  ListItemText,
  InputAdornment,
  Typography,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { Add, Clear, Delete, SportsMartialArts } from "@mui/icons-material";
import { useEffect, useState, useMemo, Fragment } from "react";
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
import AllUseTable from "../../components/Table/AllUseTable";
import BooleanStatusChip from "../../components/BooleanStatusChip";
import CategoriesModal from "../../components/Categories/CategoriesModal";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { callNotiStack } from "../../utils/utils";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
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
  const [page, setPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(-1);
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
  };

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

  const onSubmit = async (data: any) => {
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

    disciplineResponses.forEach((discipline) => {
      const findDiscipline = disciplineCategories.find(
        (item: any) => item.discipline === discipline.name,
      );
      const data = {
        disciplineId: String(discipline.id),
        data: { category_ids: findDiscipline.categories },
      };
      addDisciplineCategory.mutate(data, {
        onSuccess: () => {
          navigate("/events/");
          queryClient.refetchQueries({ queryKey: ["events"] });
        },
      });
      setLoading(false);
    });
  };

  const hasTegistrations = watch("has_registrations");

  useEffect(() => {
    if (hasTegistrations) {
      setExpanded(true);
    }
  }, [hasTegistrations]);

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
        description={
          <>
            {t("events.form.description")}
          </>
        }
        title={t("events.form.title")}
      ></PageInfoCard>
      <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }}>
        <FormCard title={t("events.form.typeSection")}>
          <Grid container p={2} spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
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
            </Grid>
            <Grid container size={{ xs: 12, md: 6 }}>
              <Controller
                name="has_registrations"
                control={eventMetadataControl}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_registrations}
                  >
                    <FormLabel>
                      {t("events.form.registrationsHelp")}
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
                              setExpanded((prev) => !prev);
                            }}
                            name="has_registrations"
                          />
                        }
                        label={t("events.form.registrations")}
                        sx={{ justifyContent: "left" }}
                      />
                      {field.value && (
                        <FormHelperText variant="filled" sx={{ fontSize: 12 }}>
                          {t("events.form.registrationsDetails")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid container size={{ xs: 12, md: 6 }}>
              <Controller
                name="has_categories"
                control={eventMetadataControl}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_categories}
                  >
                    <FormLabel>
                      {t("events.form.categoriesHelp")}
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
                              if (e.target.checked) {
                                setIsCategoriesExpanded(true);
                              } else {
                                setIsCategoriesExpanded(false);
                              }
                            }}
                            name="has_registrations"
                          />
                        }
                        label={t("events.form.categories")}
                        sx={{ justifyContent: "left" }}
                      />
                    </Stack>
                  </FormControl>
                )}
              />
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
          <Grid size={{ xs: 12, md: 6 }} container spacing={2} p={2}>
            <Grid
              container
              justifyContent="space-between"
              alignItems="center"
              size={12}
              spacing={1}
            >
              <Grid container size={10}>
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
                              color={discipline === "" ? "disabled" : "error"}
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
                <FormHelperText variant="filled" sx={{ fontSize: 11, mx: 0 }}>
                  {t("events.form.disciplineHelp")}
                </FormHelperText>
              </Grid>
              <Grid container size={1}>
                <Tooltip title={t("events.form.add")}>
                  <span>
                    <IconButton
                      onClick={() => {
                        if (discipline === "") {
                          setDisciplineWarning(true);
                          return;
                        }

                        const isCoach = getValues("is_coach");
                        const isTeam = getValues("is_team");

                        setDisciplines((prev) => [...prev, discipline]);

                        setDisciplineOptions((prev) => [
                          ...prev,
                          {
                            discipline,
                            is_coach: isCoach,
                            is_team: isTeam,
                          },
                        ]);

                        // Now it's safe to reset
                        setValue("is_coach", false);
                        setValue("is_team", false);
                        setDiscipline("");
                      }}
                    >
                      <Add color="success" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Grid>
            </Grid>
            <Grid container size={12}>
              <Controller
                name="is_coach"
                control={eventMetadataControl}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.is_coach}
                  >
                    <FormLabel sx={{ fontSize: 13 }}>
                      {t("events.form.coachDisciplineHelp")}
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
                            name="is_coach"
                          />
                        }
                        label={t("events.form.coaches")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {field.value && (
                        <FormHelperText
                          variant="filled"
                          sx={{ fontSize: 12, marginLeft: "14px" }}
                        >
                          {t("events.form.coachOnly")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid container size={12}>
              <Controller
                name="is_team"
                control={eventMetadataControl}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.is_team}
                  >
                    <FormLabel sx={{ fontSize: 13 }}>
                      {t("events.form.teamDisciplineHelp")}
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
                            name="is_team"
                          />
                        }
                        label={t("events.form.teams")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {field.value && (
                        <FormHelperText variant="filled" sx={{ fontSize: 12 }}>
                          {t("events.form.teamsOnly")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>
          <Grid
            container
            size={{ xs: 12, md: 6 }}
            textAlign={"center"}
            justifyContent={"center"}
          >
            <Grid
              container
              m={2}
              spacing={2}
              p={2}
              borderRadius={3}
              bgcolor={"action.hover"}
              size={12}
            >
              {disciplines.length === 0 ? (
                <Typography variant="body2" p={3} color="textDisabled">
                  {t("events.form.noDisciplines")}
                </Typography>
              ) : (
                <Grid container size={12}>
                  {disciplines.map((discipline, index) => {
                    const options = disciplineOptions.filter(
                      (opt) => opt.discipline === discipline,
                    );
                    return (
                      <Grid
                        size={12}
                        container
                        key={index}
                        alignItems="center"
                        sx={{ border: 1, borderRadius: 3 }}
                      >
                        <ListItemButton disableTouchRipple>
                          <ListItemIcon>
                            <SportsMartialArts />
                          </ListItemIcon>
                          <ListItemText
                            slotProps={{ primary: { fontSize: 14 } }}
                            primary={discipline}
                            secondary={
                              <Stack direction="row" spacing={1} mt={0.5}>
                                {options.map((opt, idx) => (
                                  <Fragment key={idx}>
                                    {opt.is_coach && (
                                      <Chip
                                        color="success"
                                        size="small"
                                        label={t("events.form.coaches")}
                                      />
                                    )}
                                    {opt.is_team && (
                                      <Chip
                                        color="success"
                                        size="small"
                                        label={t("events.form.teams")}
                                      />
                                    )}
                                  </Fragment>
                                ))}
                              </Stack>
                            }
                          />
                        </ListItemButton>

                        <IconButton onClick={() => handleRemove(discipline)}>
                          <Delete color="error" />
                        </IconButton>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Grid>
          </Grid>
        </FormAccordion>
        <FormAccordion
          title={t("events.form.categoriesSection")}
          expanded={isCategoriesExpanded}
          tooltipMessage={t("events.form.categoriesTooltip")}
        >
          <Grid
            size={{ xs: 12, md: 3 }}
            container
            direction={"column"}
            justifyContent={"flex-end"}
          >
            {disciplines.length === 0 ||
            (disciplines.length === 1 &&
              disciplines[0].toLowerCase() === "treinadores") ? (
              <Grid m={1} mb={5} container size={12} justifyContent="center">
                <Typography color="textDisabled">
                  {t("events.form.addDisciplinesHint")}
                </Typography>
              </Grid>
            ) : (
              <List dense sx={{ mb: 2 }}>
                {disciplines
                  .filter(
                    (discipline: string) =>
                      discipline.toLowerCase() !== "treinadores",
                  )
                  .map((discipline, index) => (
                    <ListItem key={index}>
                      <ListItemButton
                        selected={discipline === selectedDisciplineForCategory}
                        onClick={() => {
                          setSelectedDisciplineForCategory(discipline);
                          const options = disciplineOptions.find(
                            (item) => item.discipline === discipline,
                          );
                          if (options?.is_team) {
                            setIsTeam(true);
                          } else if (!options?.is_team) {
                            setIsTeam(false);
                          }
                        }}
                        sx={{ p: 1, pl: 3 }}
                      >
                        <ListItemIcon>
                          <SportsMartialArts fontSize="large" />
                        </ListItemIcon>
                        {discipline}
                      </ListItemButton>
                    </ListItem>
                  ))}
              </List>
            )}
            <Grid container mx={2} justifyContent={"flex-end"}>
              <Button
                variant="contained"
                size="small"
                color="success"
                onClick={handleCategoriesModalOpen}
                startIcon={<Add />}
                disabled={selectedDisciplineForCategory === ""}
              >
                {t("events.form.add")}
              </Button>
            </Grid>
          </Grid>
          <Grid size={{ xs: 12, md: 9 }}>
            {isCategoriesLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <CircularProgress />
              </Box>
            ) : selectedDisciplineForCategory === "" ? (
              <Grid container size={12} justifyContent="center">
                <Typography variant="body2" mt={5} color="textDisabled">
                  {t("events.form.selectDiscipline")}
                </Typography>
              </Grid>
            ) : (
              <AllUseTable
                type="CategoriasReadOnly"
                data={categoryRows}
                count={categoryRows?.length ?? 0}
                columnsHeaders={columnMaping}
                actions
                selection={false}
                deletable
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                userRole={userRole}
                selectedDisciplineForCategory={selectedDisciplineForCategory}
                setDisciplineCategories={setDisciplineCategories}
              ></AllUseTable>
            )}
          </Grid>
        </FormAccordion>
        <Grid
          mt={2}
          justifyContent="flex-end"
          spacing={2}
          container
          size={12}
        >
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
      </Grid>
    </>
  );
}

import {
  Typography,
  Grid,
  Stack,
  TextField,
  MenuItem,
  CircularProgress,
  Chip,
  FormHelperText,
  FormControl,
  FormControlLabel,
  FormLabel,
  Switch,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { disciplinesHooks, drawsHooks } from "../../hooks";
import { useEffect } from "react";
import { getGraduationFromValue } from "../../config";
import { useTranslation } from "react-i18next";

export default function MergeBracketModal(
  props: Readonly<{ isOpen: boolean; handleClose: any; title: any }>,
) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      category: "",
      splitClubs: false,
      splitFavourites: false,
    },
  });
  const { data, refetch, isLoading } =
    disciplinesHooks.useFetchSingleDisciplines(props.title?.discipline);

  const mergeBracket = drawsHooks.useMergeBrackets();

  useEffect(() => {
    if (props.title) {
      refetch();
    }
  }, [props.title]);

  const availableCategories = data?.categories.filter(
    (category) =>
      category.id !== props.title?.category?.id &&
      !data?.hidden_category_ids?.includes(category.id) &&
      category.min_age === props.title?.category?.min_age &&
      category.max_age === props.title?.category?.max_age &&
      category.gender === props.title?.category?.gender,
  );

  const onSubmit = (data: any) => {
    if (data.name === "") {
      setError("name", { message: t("draw.merge.required") });
    }
    if (data.category === "") {
      setError("category", { message: t("draw.merge.required") });
    }

    if (data.name !== "" && data.category !== "") {
      const formData = {
        name: data.name,
        category_id: data.category,
        splitClubs: data.splitClubs,
        splitFavourites: data.splitFavourites,
      };
      mergeBracket.mutate(
        { bracketId: props.title?.id, data: formData },
        {
          onSuccess: () => {
            reset();
            props.handleClose();
          },
        },
      );
    }
  };

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={() => {
        props.handleClose();
        reset();
      }}
      title={t("draw.merge.title", { name: props.title?.name })}
      onSubmit={handleSubmit(onSubmit)}
      size="md"
    >
      <Grid container alignItems={"center"}>
        <Typography px={2} pb={2} variant="body1">
          {t("draw.merge.intro")}
        </Typography>
        <Typography px={2} variant="body1">
          {t("draw.merge.newName")}
        </Typography>
        <Grid m={2} size={6}>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("draw.columns.name")}
                required
                fullWidth
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                }}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
        </Grid>
        <Typography px={2} variant="body1">
          {t("draw.merge.chooseCategory")}
        </Typography>
        <Grid m={2} size={6}>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <TextField
                color="warning"
                variant={"outlined"}
                label={t("draw.category")}
                required
                select
                fullWidth
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                }}
                error={!!errors.category}
                helperText={errors.category?.message}
              >
                {isLoading ? (
                  <MenuItem
                    disabled
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      my: 3,
                    }}
                  >
                    <CircularProgress sx={{ mr: 2 }} />{t("draw.loadingAthletes")}
                  </MenuItem>
                ) : (
                  [
                    availableCategories?.length === 0 ? (
                      <MenuItem key="empty" disabled>
                        {t("draw.noOptions")}
                      </MenuItem>
                    ) : (
                      <MenuItem
                        key="placeholder"
                        sx={{ color: "text.disabled" }}
                        value=""
                      >
                        {t("draw.select")}
                      </MenuItem>
                    ),
                    ...(availableCategories?.map(
                      (category: any, index: number) => (
                        <MenuItem
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "stretch",
                            gap: 1,
                            py: 1.5,
                            whiteSpace: "normal",
                          }}
                          key={category.id ?? index}
                          value={category.id}
                        >
                          <Typography variant="subtitle2" fontWeight={700}>
                            {category.name}{" "}
                            {t(`members.genders.${category.gender}`, {
                              defaultValue: category.gender,
                            })}
                          </Typography>
                          <Stack spacing={0.75}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 68 }}
                              >
                                {t("events.categories.age")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimumAge", {
                                  value: category.min_age ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximumAge", {
                                  value: category.max_age ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 68 }}
                              >
                                {t("events.categories.rank")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimum", {
                                  value:
                                    getGraduationFromValue(
                                      Number(category.min_grad),
                                    ) ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximum", {
                                  value:
                                    getGraduationFromValue(
                                      Number(category.max_grad),
                                    ) ?? "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                              useFlexGap
                              flexWrap="wrap"
                            >
                              <Typography
                                variant="caption"
                                fontWeight={600}
                                color="text.secondary"
                                sx={{ minWidth: 68 }}
                              >
                                {t("events.categories.weight")}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.minimum", {
                                  value: category.min_weight
                                    ? `${category.min_weight} Kg`
                                    : "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                              <Chip
                                size="small"
                                variant="outlined"
                                label={t("events.categories.maximum", {
                                  value: category.max_weight
                                    ? `${category.max_weight} Kg`
                                    : "N/A",
                                })}
                                sx={{ borderColor: "divider" }}
                              />
                            </Stack>
                            {category.max_athletes ? (
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                useFlexGap
                                flexWrap="wrap"
                              >
                                <Typography
                                  variant="caption"
                                  fontWeight={600}
                                  color="text.secondary"
                                  sx={{ minWidth: 68 }}
                                >
                                  {t("events.categories.team")}
                                </Typography>
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={t("events.categories.maximumAthletes", {
                                    count: category.max_athletes,
                                  })}
                                  sx={{ borderColor: "divider" }}
                                />
                              </Stack>
                            ) : null}
                          </Stack>
                        </MenuItem>
                      ),
                    ) ?? []),
                  ]
                )}
              </TextField>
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
        <FormHelperText sx={{ px: 2, mt: 5, fontSize: 12 }}>
          {t("draw.merge.note")}
        </FormHelperText>
      </Grid>
    </InfoBaseModal>
  );
}

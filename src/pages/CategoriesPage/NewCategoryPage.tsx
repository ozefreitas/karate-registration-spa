import {
  Grid,
  TextField,
  MenuItem,
  Stack,
  FormControl,
  FormLabel,
  FormControlLabel,
  FormHelperText,
  Switch,
  Typography,
  Button,
  InputAdornment,
  IconButton,
} from "@mui/material";
import FormCard from "../../dashboard/FormCard";
import { Controller, useForm } from "react-hook-form";
import { GenderOptions, GraduationsOptions } from "../../config";
import FormAccordion from "../../dashboard/FormAccordion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categoriesHooks } from "../../hooks";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import { Clear } from "@mui/icons-material";
import { callNotiStack } from "../../utils/utils";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";

export default function NewCategoryPage() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [isAgeExpanded, setIsAgeExpanded] = useState<boolean>(true);
  const [isGradExpanded, setIsGradExpanded] = useState<boolean>(true);
  const [isWeightExpanded, setIsWeightExpanded] = useState<boolean>(false);
  const [isMaxAthletesExpanded, setIsMaxAthletesExpanded] =
    useState<boolean>(false);
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      gender: "",
      has_age: true,
      min_age: "",
      max_age: "",
      has_grad: true,
      min_grad: "",
      max_grad: "",
      has_weight: false,
      // this is a switch, so false is separation and true is limits
      weight_type: false,
      min_weight: undefined,
      max_weight: undefined,
      has_athlete_max: false,
      max_athletes: "",
    },
  });

  const weight_type = watch("weight_type");

  useEffect(() => {
    setValue("min_weight", undefined);
    setValue("max_weight", undefined);
  }, [weight_type, setValue]);

  const createCategory = categoriesHooks.useCreateCategory();

  const onSubmit = (data: any) => {
    const formData = {
      name: data.name,
      gender: data.gender,
      min_age: Number(data.min_age),
      max_age: Number(data.max_age),
      min_grad: data.min_grad === "" ? undefined : data.min_grad,
      max_grad: data.max_grad === "" ? undefined : data.max_grad,
      min_weight: data.min_weight,
      max_weight: data.max_weight,
      max_athletes: data.max_athletes === "" ? undefined : data.max_athletes,
    };

    if (data.gender === "Ambos") {
      const formData1 = {
        ...formData,
        gender: "Masculino",
      };
      const formData2 = {
        ...formData,
        gender: "Feminino",
      };

      createCategory.mutate({ data: formData1 });

      createCategory.mutate(
        { data: formData2 },
        {
          onSuccess: () => {
            callNotiStack(
              enqueueSnackbar,
              t("categories.form.createdBoth"),
              "success",
              5000,
            );
            reset();
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
          onError: () => {
            // reset();
          },
        },
      );
    } else if (data.has_weight && !data.weight_type) {
      const formData1 = {
        ...formData,
        min_weight: data.max_weight,
        max_weight: undefined,
      };
      const formData2 = {
        ...formData,
        min_weight: undefined,
        max_weight: data.max_weight,
      };

      createCategory.mutate({ data: formData1 });

      createCategory.mutate(
        { data: formData2 },
        {
          onSuccess: () => {
            callNotiStack(
              enqueueSnackbar,
              t("categories.form.createdBoth"),
              "success",
              5000,
            );
            reset();
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
          onError: () => {
            // reset();
          },
        },
      );
    } else {
      createCategory.mutate(
        { data: formData },
        {
          onSuccess: () => {
            callNotiStack(
              enqueueSnackbar,
              t("categories.form.created"),
              "success",
              5000,
            );
            reset();
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
          onError: () => {
            // reset();
          },
        },
      );
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: any) => {
      if (event.key === "Enter") {
        event.preventDefault();
        document.getElementById("add_another_cat_button")?.click();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <PageInfoCard
        description={<>{t("categories.form.description")}</>}
        title={t("categories.form.title")}
      ></PageInfoCard>
      <Grid container m={{ xs: 1, sm: 2, md: 4 }} spacing={2}>
        <FormCard title={t("categories.form.generalSection")}>
          <Grid container spacing={4} m={2} size={12}>
            <Grid size={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("categories.form.name")}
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
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.name"),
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
            <Grid size={6}>
              <Controller
                name="gender"
                control={control}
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
                    label={t("categories.form.gender")}
                    fullWidth
                    required
                    select
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("gender") === ""}
                              onClick={() => setValue("gender", "")}
                              edge="end"
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.gender"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("gender") === "" ? "disabled" : "error"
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
                  >
                    {GenderOptions.map((item, index) => (
                      <MenuItem key={index} value={item.value}>
                        {t(`members.genders.${item.value}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid container size={6}>
              <Controller
                name="has_age"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_age}
                  >
                    <FormLabel sx={{ mb: 1 }}>
                      {t("categories.form.hasAgeHelp")}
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
                                setIsAgeExpanded(true);
                              } else {
                                setIsAgeExpanded(false);
                              }
                            }}
                            name="has_age"
                          />
                        }
                        label={t("categories.form.ages")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {field.value && (
                        <FormHelperText
                          variant="filled"
                          sx={{ fontSize: 12, marginLeft: "14px" }}
                        >
                          {t("categories.form.atLeastOneLimit")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid container size={6}>
              <Controller
                name="has_grad"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_age}
                  >
                    <FormLabel sx={{ mb: 1 }}>
                      {t("categories.form.hasRankHelp")}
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
                                setIsGradExpanded(true);
                              } else {
                                setIsGradExpanded(false);
                              }
                            }}
                            name="has_grad"
                          />
                        }
                        label={t("categories.form.ranks")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {field.value && (
                        <FormHelperText
                          variant="filled"
                          sx={{ fontSize: 12, marginLeft: "14px" }}
                        >
                          {t("categories.form.atLeastOneLimit")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid container size={6}>
              <Controller
                name="has_weight"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_age}
                  >
                    <FormLabel sx={{ mb: 1 }}>
                      {t("categories.form.hasWeightHelp")}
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
                                setIsWeightExpanded(true);
                              } else {
                                setIsWeightExpanded(false);
                              }
                            }}
                            name="has_weight"
                          />
                        }
                        label={t("categories.form.weights")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      {field.value && (
                        <FormHelperText
                          variant="filled"
                          sx={{ fontSize: 12, marginLeft: "14px" }}
                        >
                          {t("categories.form.weightLimitRequirement")}
                        </FormHelperText>
                      )}
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid container size={6}>
              <Controller
                name="has_athlete_max"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_age}
                  >
                    <FormLabel sx={{ mb: 1 }}>
                      {t("categories.form.hasTeamLimitHelp")}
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
                                setIsMaxAthletesExpanded(true);
                              } else {
                                setIsMaxAthletesExpanded(false);
                              }
                            }}
                            name="has_athlete_max"
                          />
                        }
                        label={t("categories.form.teamLimit")}
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>
        </FormCard>
        <FormAccordion
          title={t("categories.form.ageSection")}
          expanded={isAgeExpanded}
          tooltipMessage={t("categories.form.ageSectionTooltip")}
          size="split"
        >
          <Grid container spacing={4} m={2} size={12}>
            <Grid size={6}>
              <Controller
                name="min_age"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    type="number"
                    variant={"outlined"}
                    label={t("categories.form.minimumAge")}
                    fullWidth
                    required={isAgeExpanded}
                    disabled={!isAgeExpanded}
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("min_age") === ""}
                              onClick={() => setValue("min_age", "")}
                              edge="end"
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.minimumAge"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("min_age") === "" ? "disabled" : "error"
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
                  />
                )}
              />
            </Grid>
            <Grid size={6}>
              <Controller
                name="max_age"
                control={control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    type="number"
                    variant={"outlined"}
                    label={t("categories.form.maximumAge")}
                    fullWidth
                    required={isAgeExpanded}
                    disabled={!isAgeExpanded}
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("max_age") === ""}
                              onClick={() => setValue("max_age", "")}
                              edge="end"
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.maximumAge"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("max_age") === "" ? "disabled" : "error"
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
                  />
                )}
              />
            </Grid>
          </Grid>
        </FormAccordion>
        <FormAccordion
          title={t("categories.form.rankSection")}
          expanded={isGradExpanded}
          tooltipMessage={t("categories.form.rankSectionTooltip")}
          size="split"
        >
          <Grid container spacing={4} m={2} size={12}>
            <Grid size={6}>
              <Controller
                name="min_grad"
                control={control}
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
                    label={t("categories.form.minimumRank")}
                    select
                    fullWidth
                    required={isGradExpanded}
                    disabled={!isGradExpanded}
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("min_grad") === ""}
                              onClick={() => setValue("min_grad", "")}
                              edge="end"
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.minimumRank"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("min_grad") === ""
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
                    error={!!errors.min_grad}
                    helperText={errors.min_grad?.message}
                  >
                    <MenuItem sx={{ color: "lightgrey" }} value="">
                      {t("categories.form.select")}
                    </MenuItem>
                    {GraduationsOptions.map((item, index) => (
                      <MenuItem key={index} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid container size={6}>
              <Controller
                name="max_grad"
                control={control}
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
                    label={t("categories.form.maximumRank")}
                    select
                    fullWidth
                    required={isGradExpanded}
                    disabled={!isGradExpanded}
                    {...field}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              disabled={watch("max_grad") === ""}
                              onClick={() => setValue("max_grad", "")}
                              edge="end"
                              aria-label={t("categories.form.clearField", {
                                field: t("categories.form.maximumRank"),
                              })}
                            >
                              <Clear
                                color={
                                  watch("max_grad") === ""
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
                    error={!!errors.max_grad}
                    helperText={errors.max_grad?.message}
                  >
                    <MenuItem sx={{ color: "lightgrey" }} value="">
                      {t("categories.form.select")}
                    </MenuItem>
                    {GraduationsOptions.map((item, index) => (
                      <MenuItem key={index} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
          </Grid>
        </FormAccordion>
        <FormAccordion
          title={t("categories.form.weightSection")}
          expanded={isWeightExpanded}
          tooltipMessage={t("categories.form.weightSectionTooltip")}
          size="split"
        >
          <Grid container spacing={4} m={2} size={12}>
            <Grid size={6}>
              <Controller
                name="weight_type"
                control={control}
                render={({ field }) => (
                  <FormControl
                    component="fieldset"
                    variant="standard"
                    error={!!errors.has_age}
                  >
                    <FormLabel sx={{ mb: 1 }}>
                      {t("categories.form.weightTypeHelp")}
                    </FormLabel>
                    <Stack spacing={1} direction="row" alignItems="center">
                      <Typography>{t("categories.form.separation")}</Typography>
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
                            name="has_weight"
                          />
                        }
                        label=""
                        sx={{ justifyContent: "left", marginLeft: 0 }}
                      />
                      <Typography sx={{ pl: 1 }}>
                        {t("categories.form.limits")}
                      </Typography>
                    </Stack>
                  </FormControl>
                )}
              />
            </Grid>
            {weight_type ? (
              <>
                <Grid size={3}>
                  <Controller
                    name="min_weight"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        color="warning"
                        type="number"
                        variant={"outlined"}
                        label={t("categories.form.minimumWeight")}
                        fullWidth
                        required={isAgeExpanded}
                        disabled={!isAgeExpanded}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={3}>
                  <Controller
                    name="max_weight"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        color="warning"
                        type="number"
                        variant={"outlined"}
                        label={t("categories.form.maximumWeight")}
                        fullWidth
                        required={isAgeExpanded}
                        disabled={!isAgeExpanded}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                      />
                    )}
                  />
                </Grid>
              </>
            ) : (
              <Grid size={3}>
                <Controller
                  name="max_weight"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      color="warning"
                      type="number"
                      variant={"outlined"}
                      label={t("categories.form.weight")}
                      fullWidth
                      required={isAgeExpanded}
                      disabled={!isAgeExpanded}
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                    />
                  )}
                />
              </Grid>
            )}
          </Grid>
        </FormAccordion>
        <FormAccordion
          title={t("categories.form.teamSection")}
          expanded={isMaxAthletesExpanded}
          tooltipMessage={t("categories.form.teamSectionTooltip")}
          size="split"
        >
          <Grid m={2} size={12}>
            <Controller
              name="max_athletes"
              control={control}
              render={({ field }) => (
                <TextField
                  color="warning"
                  type="number"
                  variant={"outlined"}
                  label={t("categories.form.maximumAthletes")}
                  required={isMaxAthletesExpanded}
                  disabled={!isMaxAthletesExpanded}
                  {...field}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            disabled={watch("max_athletes") === ""}
                            onClick={() => setValue("max_athletes", "")}
                            edge="end"
                            aria-label={t("categories.form.clearField", {
                              field: t("categories.form.maximumAthletes"),
                            })}
                          >
                            <Clear
                              color={
                                watch("max_athletes") === ""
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
                />
              )}
            />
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
            id="add_another_cat_button"
            variant="contained"
            color={"success"}
            type={"submit"}
            onClick={() => {
              handleSubmit(onSubmit)();
              setValue("min_age", "");
              setValue("max_age", "");
            }}
          >
            {t("categories.form.submitAddAnother")}
          </Button>
          <Button
            variant="contained"
            color={"success"}
            type={"submit"}
            onClick={() => {
              handleSubmit(onSubmit)();
              navigate("/categories/");
            }}
          >
            {t("categories.form.submitBack")}
          </Button>
          <Button
            variant="outlined"
            type={"submit"}
            onClick={() => {
              navigate("/categories/");
            }}
          >
            {t("categories.form.back")}
          </Button>
        </Grid>
      </Grid>
    </>
  );
}

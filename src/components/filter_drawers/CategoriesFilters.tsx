import {
  List,
  Button,
  Grid,
  FormControl,
  Stack,
  FormControlLabel,
  Switch,
  Typography,
  Chip,
} from "@mui/material";
import { Controller } from "react-hook-form";
import { Tune } from "@mui/icons-material";
import { GenderOptions } from "../../config";
import { categoryFilteringAgeOptions } from "../../dashboard/filters";
import FilterDrawer from "./FilterDrawer";
import { useTranslation } from "react-i18next";

export default function CategoriesFilters(
  props: Readonly<{
    isLoading: boolean;
    control: any;
    errors: any;
    reset: any;
    watch: any;
    setValue: any;
    changedCount: number;
  }>
) {
  const { t } = useTranslation();
  const filterLabelKeys: Record<string, string> = {
    minAge: "categories.filters.minimumAge",
    maxAge: "categories.filters.maximumAge",
    minGrad: "categories.filters.minimumRank",
    maxGrad: "categories.filters.maximumRank",
    minWeight: "categories.filters.minimumWeight",
    maxWeight: "categories.filters.maximumWeight",
  };
  const drawerContent = (
    <>
      <List sx={{ p: 1, mt: 2 }}>
        <Typography variant="h6" pl={2} mb={3}>
          {t("categories.filters.title")}
        </Typography>
        <Grid sx={{ p: 3, pt: 1, pb: 1 }} container size={6}>
          <Controller
            name="hasAge"
            control={props.control}
            render={({ field }) => (
              <FormControl
                sx={{ width: "100%" }}
                component="fieldset"
                variant="standard"
                error={!!props.errors.hasAge}
              >
                <Stack>
                  <FormControlLabel
                    labelPlacement="start"
                    control={
                      <Switch
                        sx={{ ml: 2 }}
                        {...field}
                        checked={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          props.setValue("minAge", true);
                          props.setValue("maxAge", true);
                        }}
                        name="hasAge"
                      />
                    }
                    label={t("categories.filters.hasAge")}
                    sx={{ justifyContent: "space-between", marginLeft: 0 }}
                  />
                </Stack>
              </FormControl>
            )}
          />
        </Grid>
        {props.watch("hasAge") ? (
          <Grid
            sx={{ p: 3, pt: 1 }}
            alignItems={"center"}
            container
            spacing={2}
          >
            {categoryFilteringAgeOptions
              .filter((item: any) => ["minAge", "maxAge"].includes(item.value))
              .map((item: any, index: any) => (
                <Controller
                  key={index}
                  name={item.value}
                  control={props.control}
                  render={({ field }) => (
                    <Chip
                      variant={field.value ? "filled" : "outlined"}
                      color={field.value ? "success" : "default"}
                      clickable
                      onClick={() => field.onChange(!field.value)}
                      label={t(filterLabelKeys[item.value])}
                    ></Chip>
                  )}
                ></Controller>
              ))}
          </Grid>
        ) : null}
        <Grid sx={{ p: 3, pt: 1, pb: 1 }} container size={6}>
          <Controller
            name="hasGrad"
            control={props.control}
            render={({ field }) => (
              <FormControl
                sx={{ width: "100%" }}
                component="fieldset"
                variant="standard"
                error={!!props.errors.hasGrad}
              >
                <Stack>
                  <FormControlLabel
                    labelPlacement="start"
                    control={
                      <Switch
                        sx={{ ml: 2 }}
                        {...field}
                        checked={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          props.setValue("minGrad", true);
                          props.setValue("maxGrad", true);
                        }}
                        name="hasGrad"
                      />
                    }
                    label={t("categories.filters.hasRank")}
                    sx={{ justifyContent: "space-between", marginLeft: 0 }}
                  />
                </Stack>
              </FormControl>
            )}
          />
        </Grid>
        {props.watch("hasGrad") ? (
          <Grid
            sx={{ p: 3, pt: 1 }}
            alignItems={"center"}
            container
            spacing={2}
          >
            {categoryFilteringAgeOptions
              .filter((item: any) =>
                ["minGrad", "maxGrad"].includes(item.value)
              )
              .map((item: any, index: any) => (
                <Controller
                  key={index}
                  name={item.value}
                  control={props.control}
                  render={({ field }) => (
                    <Chip
                      variant={field.value ? "filled" : "outlined"}
                      color={field.value ? "success" : "default"}
                      clickable
                      onClick={() => field.onChange(!field.value)}
                      label={t(filterLabelKeys[item.value])}
                    ></Chip>
                  )}
                ></Controller>
              ))}
          </Grid>
        ) : null}
        <Grid sx={{ p: 3, pt: 1, pb: 1 }} container size={6}>
          <Controller
            name="hasWeight"
            control={props.control}
            render={({ field }) => (
              <FormControl
                sx={{ width: "100%" }}
                component="fieldset"
                variant="standard"
                error={!!props.errors.hasWeight}
              >
                <Stack>
                  <FormControlLabel
                    labelPlacement="start"
                    control={
                      <Switch
                        sx={{ ml: 2 }}
                        {...field}
                        checked={field.value}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          props.setValue("minWeight", true);
                          props.setValue("maxWeight", true);
                        }}
                        name="hasWeight"
                      />
                    }
                    label={t("categories.filters.hasWeight")}
                    sx={{ justifyContent: "space-between", marginLeft: 0 }}
                  />
                </Stack>
              </FormControl>
            )}
          />
        </Grid>
        {props.watch("hasWeight") ? (
          <Grid
            sx={{ p: 3, pt: 0 }}
            alignItems={"center"}
            container
            spacing={2}
          >
            {categoryFilteringAgeOptions
              .filter((item: any) =>
                ["minWeight", "maxWeight"].includes(item.value)
              )
              .map((item: any, index: any) => (
                <Controller
                  key={index}
                  name={item.value}
                  control={props.control}
                  render={({ field }) => (
                    <Chip
                      variant={field.value ? "filled" : "outlined"}
                      color={field.value ? "success" : "default"}
                      clickable
                      onClick={() => field.onChange(!field.value)}
                      label={t(filterLabelKeys[item.value])}
                    ></Chip>
                  )}
                ></Controller>
              ))}
          </Grid>
        ) : null}
        <Grid px={3} py={2} alignItems={"center"} container spacing={2}>
          <Typography>{t("categories.filters.gender")}</Typography>
          {GenderOptions.filter(
            (item: any) => item.label !== "Ambos" && item.label !== "Misto"
          ).map((item: any, index: any) => (
            <Controller
              key={index}
              name={`is${
                item.value.charAt(0).toUpperCase() + item.value.slice(1)
              }`}
              control={props.control}
              render={({ field }) => (
                <Chip
                  variant={field.value ? "filled" : "outlined"}
                  color={field.value ? "success" : "default"}
                  clickable
                  size="small"
                  onClick={() => field.onChange(!field.value)}
                  label={t(
                    item.value === "Masculino"
                      ? "categories.filters.male"
                      : "categories.filters.female",
                  )}
                ></Chip>
              )}
            ></Controller>
          ))}
        </Grid>
      </List>
      <Grid size={12} mt={5} mx={10} container>
        <Button
          color="error"
          sx={{ width: "100%" }}
          onClick={() => props.reset()}
          variant="contained"
        >
          {t("categories.filters.clear")}
        </Button>
      </Grid>
    </>
  );

  return (
    <FilterDrawer
      label={t("categories.filters.title")}
      changedCount={props.changedCount}
      isLoading={props.isLoading}
      icon={<Tune />}
    >
      {drawerContent}
    </FilterDrawer>
  );
}

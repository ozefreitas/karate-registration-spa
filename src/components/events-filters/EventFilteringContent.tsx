import {
  List,
  Button,
  Grid,
  TextField,
  MenuItem,
  FormControl,
  Stack,
  FormControlLabel,
  Switch,
  Typography,
} from "@mui/material";

import { Controller } from "react-hook-form";

import { SeasonOptions } from "../../config";

import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function EventFilteringContent(
  props: Readonly<{
    control: any;
    reset: any;
    changedCount: number;
    setPage: any;
  }>,
) {
  const { t } = useTranslation();
  const [currentView] = useState(() => {
    return localStorage.getItem("eventsView") ?? "list";
  });

  return (
    <>
      <List sx={{ p: 1, mt: 2 }}>
        <Typography variant="h6" pl={2} mb={3}>
          {t("events.filters.title")}
        </Typography>

        <Grid container px={3} spacing={2}>
          {currentView === "list" ? (
            <Grid size={12}>
              <Controller
                name="season"
                control={props.control}
                render={({ field }) => (
                  <TextField
                    color="warning"
                    variant={"outlined"}
                    label={t("events.filters.season")}
                    type="number"
                    slotProps={{
                      htmlInput: {
                        inputMode: "numeric",
                        pattern: "[0-9]*",
                        fontSize: 13,
                      },
                    }}
                    fullWidth
                    select
                    {...field}
                    onChange={(e) => {
                      props.setPage(1);

                      field.onChange(e);
                    }}
                  >
                    {SeasonOptions.map((item, index) => (
                      <MenuItem key={index} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
          ) : null}

          <Grid size={12}>
            <Controller
              name="has_registrations"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_registrations"
                        />
                      }
                      label={t("events.filters.hasRegistrations")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="has_teams"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_teams"
                        />
                      }
                      label={t("events.filters.hasTeams")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="has_categories"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_categories"
                        />
                      }
                      label={t("events.filters.hasCategories")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="is_open"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="is_open"
                        />
                      }
                      label={t("events.filters.registrationsOpen")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="is_retification"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="is_retification"
                        />
                      }
                      label={t("events.filters.rectificationPeriod")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="is_closed"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="is_closed"
                        />
                      }
                      label={t("events.filters.registrationsClosed")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="has_ended"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_ended"
                        />
                      }
                      label={t("events.filters.completed")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="has_not_ended"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_ended"
                        />
                      }
                      label={t("events.filters.notCompleted")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>

          <Grid size={12}>
            <Controller
              name="isOngoing"
              control={props.control}
              render={({ field }) => (
                <FormControl
                  sx={{ width: "100%" }}
                  component="fieldset"
                  variant="standard"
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
                            props.setPage(1);

                            field.onChange(e.target.checked);
                          }}
                          name="has_ended"
                        />
                      }
                      label={t("events.filters.ongoingToday")}
                      sx={{ justifyContent: "space-between", marginLeft: 0 }}
                    />
                  </Stack>
                </FormControl>
              )}
            />
          </Grid>
        </Grid>
      </List>

      <Grid size={12} my={3} mx={10} container>
        <Button
          color="error"
          sx={{ width: "100%" }}
          onClick={() => props.reset()}
          variant="contained"
          disabled={props.changedCount === 0}
        >
          {t("events.filters.clear")}
        </Button>
      </Grid>
    </>
  );
}

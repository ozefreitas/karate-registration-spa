import {
  Paper,
  Grid,
  TextField,
  MenuItem,
  CircularProgress,
  Chip,
  Typography,
  Checkbox,
  FormControlLabel,
  Box,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Person,
  SportsMartialArts,
  Flag,
  Group,
  ModeStandby,
  PersonOff,
} from "@mui/icons-material";
import { Controller } from "react-hook-form";
import { KataOptions } from "../../config";
import { drawsHooks } from "../../hooks";
import { useTranslation } from "react-i18next";

interface MatchDetailEditCardProps {
  isKata: boolean;
  color: string;
  control: any;
  reverse?: boolean;
  bracketId: number;
  scoring?: boolean;
  team?: boolean;
  watch?: any;
}

function InfoRow({
  color,
  icon,
  value,
  reverse,
}: Readonly<{
  color: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  reverse?: boolean;
}>) {
  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: reverse ? "flex-end" : "flex-start",
        gap: 2,
        p: 2,
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      {reverse ? (
        <>
          {value}
          <Box
            sx={(theme) => ({
              width: 40,
              height: 40,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              bgcolor:
                color === "Aka"
                  ? "error.main"
                  : alpha(theme.palette.text.primary, 0.06),
              color: color === "Aka" ? "error.contrastText" : "text.primary",
              border: "1px solid",
              borderColor: color === "Aka" ? "error.main" : "divider",
            })}
          >
            {icon}
          </Box>
        </>
      ) : (
        <>
          <Box
            sx={(theme) => ({
              width: 40,
              height: 40,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              bgcolor:
                color === "Aka"
                  ? "error.main"
                  : alpha(theme.palette.text.primary, 0.06),
              color: color === "Aka" ? "error.contrastText" : "text.primary",
              border: "1px solid",
              borderColor: color === "Aka" ? "error.main" : "divider",
            })}
          >
            {icon}
          </Box>
          {value}
        </>
      )}
    </Paper>
  );
}

export default function MatchDetailEditCard({
  isKata,
  color,
  control,
  reverse,
  bracketId,
  scoring,
  team,
  watch,
}: Readonly<MatchDetailEditCardProps>) {
  const { t } = useTranslation();
  // Retrieve all members inside a given bracked
  const { data: bracketMembersData, isLoading: isBracketMembersLoading } =
    drawsHooks.useMembersPerBracketData(bracketId);

  const { data: bracketTeamsData, isLoading: isBracketTeamsLoading } =
    drawsHooks.useTeamsPerBracketData(bracketId);

  return (
    <Grid container direction={"column"} gap={2} width={"100%"}>
      <InfoRow
        color={color}
        icon={team ? <Group /> : <Person />}
        value={
          <Grid
            size={12}
            container
            columnGap={2}
            rowGap={1}
            justifyContent={"center"}
            alignItems={"center"}
          >
            <Grid container size={10}>
              <Controller
                name={
                  team
                    ? scoring
                      ? "person"
                      : `team_contender_${color === "Shiro" ? 1 : 2}`
                    : scoring
                      ? "person"
                      : `contender_${color === "Shiro" ? 1 : 2}`
                }
                control={control}
                disabled={watch(
                  `contender_${color === "Shiro" ? 1 : 2}_present`,
                )}
                render={({ field }) => (
                  <TextField
                    disabled={watch(
                      `contender_${color === "Shiro" ? 1 : 2}_present`,
                    )}
                    color="warning"
                    type="text"
                    variant="outlined"
                    fullWidth
                    label={team ? t("draw.team") : t("draw.athlete")}
                    select
                    required
                    {...field}
                    slotProps={{
                      select: {
                        renderValue: (selected) => {
                          if (!team) {
                            const selectedMember = bracketMembersData?.find(
                              (m: any) => m.id === selected,
                            );
                            return <>{selectedMember?.full_name || ""}</>;
                          }

                          const selectedTeam = bracketTeamsData?.find(
                            (m: any) => m.id === selected,
                          );

                          const athleteNames = [
                            selectedTeam?.athlete1?.full_name,
                            selectedTeam?.athlete2?.full_name,
                            selectedTeam?.athlete3?.full_name,
                            selectedTeam?.athlete4?.full_name,
                          ]
                            .filter(Boolean)
                            .join(" • ");

                          return (
                            <Grid
                              container
                              alignItems="center"
                              spacing={2}
                              m={1}
                            >
                              <Typography>{athleteNames}</Typography>
                              <Chip
                                label={selectedTeam?.club}
                                variant="outlined"
                                color="info"
                              />
                            </Grid>
                          );
                        },
                      },
                    }}
                    onChange={(e) => field.onChange(e)}
                  >
                    {team ? (
                      isBracketTeamsLoading ? (
                        <MenuItem
                          disabled
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            my: 3,
                          }}
                        >
                          <CircularProgress sx={{ mr: 2 }} />{t("draw.match.loadingTeams")}
                        </MenuItem>
                      ) : (
                        [
                          bracketTeamsData?.length === 0 ? (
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
                          ...(bracketTeamsData?.map((team, index: number) => {
                            const athleteNames = [
                              team?.athlete1?.full_name,
                              team?.athlete2?.full_name,
                              team?.athlete3?.full_name,
                              team?.athlete4?.full_name,
                            ]
                              .filter(Boolean)
                              .join(" • ");

                            return (
                              <MenuItem
                                sx={{ display: "flex", gap: 2, p: 2 }}
                                key={team.id ?? index}
                                value={team.id}
                              >
                                <Typography flexGrow={1}>
                                  {athleteNames}
                                </Typography>
                                <Chip size="small" label={team.club} />
                              </MenuItem>
                            );
                          }) ?? []),
                        ]
                      )
                    ) : isBracketMembersLoading ? (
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
                        bracketMembersData?.length === 0 ? (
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
                        ...(bracketMembersData?.map((person, index: number) => (
                          <MenuItem
                            sx={{ display: "flex", gap: 2, p: 2 }}
                            key={person.id ?? index}
                            value={person.id}
                          >
                            {person.full_name}
                            <Chip size="small" label={person.club} />
                            <Chip size="small" label={t("draw.match.age", { age: person.age })} />
                          </MenuItem>
                        )) ?? []),
                      ]
                    )}
                  </TextField>
                )}
              />
            </Grid>
          </Grid>
        }
        reverse={reverse}
      />
      {isKata && (
        <InfoRow
          color={color}
          icon={<SportsMartialArts />}
          value={
            <Grid
              container
              rowGap={1}
              size={12}
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Grid container size={10}>
                <Controller
                  name={
                    scoring
                      ? "kata"
                      : `kata_contender_${color === "Shiro" ? 1 : 2}`
                  }
                  disabled={watch(
                    `contender_${color === "Shiro" ? 1 : 2}_present`,
                  )}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      disabled={watch(
                        `contender_${color === "Shiro" ? 1 : 2}_present`,
                      )}
                      color="warning"
                      type="text"
                      variant={"outlined"}
                      label="Kata"
                      fullWidth
                      select
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                      // error={!!errors.kata_contender}
                    >
                      <MenuItem sx={{ px: 2, color: "text.disabled" }} value="">
                        {t("draw.select")}
                      </MenuItem>
                      {KataOptions.filter((item) => item.value !== "none").map(
                        (item, index) => (
                          <MenuItem key={index} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ),
                      )}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>
          }
          reverse={reverse}
        />
      )}
      {/* // ) : (
      //   <InfoRow
      //     color={color}
      //     icon={<Warning />}
      //     value={
      //       <Grid
      //         container
      //         rowGap={1}
      //         size={12}
      //         justifyContent={"center"}
      //         alignItems={"center"}
      //       >
      //         <Grid container size={10}></Grid>
      //       </Grid>
      //     }
      //     reverse={reverse}
      //   />
      // )} */}
      {!scoring && isKata ? (
        <InfoRow
          color={color}
          icon={<Flag />}
          value={
            <Grid
              container
              rowGap={1}
              size={12}
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Grid container size={10}>
                <Controller
                  disabled={watch(
                    `contender_${color === "Shiro" ? 1 : 2}_present`,
                  )}
                  name={`flags_contender_${color === "Shiro" ? 1 : 2}`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      disabled={watch(
                        `contender_${color === "Shiro" ? 1 : 2}_present`,
                      )}
                      color="warning"
                      type="number"
                      variant={"outlined"}
                      label={t("draw.match.flagsField")}
                      fullWidth
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                      // error={!!errors.flags_contender}
                    ></TextField>
                  )}
                />
              </Grid>
            </Grid>
          }
          reverse={reverse}
        />
      ) : !isKata ? (
        <InfoRow
          color={color}
          icon={<ModeStandby />}
          value={
            <Grid
              container
              rowGap={1}
              size={12}
              justifyContent={"center"}
              alignItems={"center"}
            >
              <Grid container size={10}>
                <Controller
                  disabled={watch(
                    `contender_${color === "Shiro" ? 1 : 2}_present`,
                  )}
                  name={`points_contender_${color === "Shiro" ? 1 : 2}`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      disabled={watch(
                        `contender_${color === "Shiro" ? 1 : 2}_present`,
                      )}
                      color="warning"
                      type="number"
                      variant={"outlined"}
                      label={team ? t("draw.match.winsField") : t("draw.match.pointsField")}
                      fullWidth
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                    ></TextField>
                  )}
                />
              </Grid>
            </Grid>
          }
          reverse={reverse}
        />
      ) : null}
      <InfoRow
        color={color}
        icon={<PersonOff />}
        value={
          <Grid
            container
            rowGap={1}
            size={12}
            justifyContent={"center"}
            alignItems={"center"}
          >
            <Grid container size={10}>
              <Controller
                name={
                  scoring
                    ? "present"
                    : `contender_${color === "Shiro" ? 1 : 2}_present`
                }
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    labelPlacement="start"
                    control={
                      <Checkbox
                        sx={{ ml: 2 }}
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label={t("draw.match.didNotShow")}
                    sx={{
                      justifyContent: "center",
                      width: "100%",
                      alignItems: "center",
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>
        }
        reverse={reverse}
      />
    </Grid>
  );
}

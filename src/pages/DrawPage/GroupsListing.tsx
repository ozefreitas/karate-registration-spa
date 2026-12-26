import {
  alpha,
  Avatar,
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Collapse,
  Divider,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CloseFullscreen,
  Groups,
  LiveTv,
  OpenInFull,
  Settings,
  Visibility,
} from "@mui/icons-material";
import { useMemo, useState } from "react";
import { drawsHooks } from "../../hooks";
import { useTranslation } from "react-i18next";

// Minimal shape of what this component needs from the matches payload.
// Your real match type has more fields; this stays compatible with it as long
// as the optional ones below match (or are absent from) your real type.
interface ContenderInfo {
  id: string;
  full_name: string;
  club: string;
}

export interface GroupMatch {
  id: number;
  group: number | null;
  group_number: number | null;
  round_number: number;
  match_number: number;
  ongoing?: boolean | null;
  contender_1: ContenderInfo | null;
  contender_2: ContenderInfo | null;
  contender_1_dorsal?: string | null;
  contender_2_dorsal?: string | null;
  winner?: { id: string } | null;
  kumiteresult?: {
    points_contender_1?: number | null;
    points_contender_2?: number | null;
  } | null;
  kataresult?: {
    flags_contender_1?: number | null;
    flags_contender_2?: number | null;
  } | null;
}

interface GroupMember {
  person: ContenderInfo;
  dorsal: string | null;
  matchesCount: number;
  matchIds: number[];
  rematchMatchIds: number[];
  extraMatchIds: number[];
}

interface GroupData {
  groupId: number;
  groupNumber: number;
  members: GroupMember[];
  matches: GroupMatch[];
  displayNumberByMatchId: Map<number, number>;
}

function buildGroups(matches: GroupMatch[]): GroupData[] {
  const groups = new Map<
    number,
    GroupData & { byPerson: Map<string, GroupMember> }
  >();

  for (const match of matches) {
    if (match.group == null) continue;

    let group = groups.get(match.group);
    if (!group) {
      group = {
        groupId: match.group,
        groupNumber: match.group_number ?? match.group,
        members: [],
        matches: [],
        displayNumberByMatchId: new Map(),
        byPerson: new Map(),
      };
      groups.set(match.group, group);
    }
    group.matches.push(match);

    const sides = [
      { person: match.contender_1, dorsal: match.contender_1_dorsal },
      { person: match.contender_2, dorsal: match.contender_2_dorsal },
    ];
    for (const { person, dorsal } of sides) {
      if (!person) continue;
      const existing = group.byPerson.get(person.id);
      if (existing) {
        existing.matchesCount += 1;
        existing.matchIds.push(match.id);
      } else {
        const member = {
          person,
          dorsal: dorsal ?? null,
          matchesCount: 1,
          matchIds: [match.id],
          rematchMatchIds: [],
          extraMatchIds: [],
        };
        group.byPerson.set(person.id, member);
        group.members.push(member);
      }
    }
  }

  return [...groups.values()]
    .map(({ byPerson, ...group }) => {
      const members = [...group.members].sort((a, b) =>
        (a.dorsal ?? "").localeCompare(b.dorsal ?? ""),
      );
      const sortedMatches = [...group.matches].sort(
        (a, b) => a.match_number - b.match_number,
      );

      if (members.length === 3) {
        const playedPairs = new Set<string>();

        for (const match of sortedMatches) {
          const first = match.contender_1;
          const second = match.contender_2;
          if (!first || !second) continue;

          const pairKey = JSON.stringify([first.id, second.id].sort());
          if (playedPairs.has(pairKey)) {
            byPerson.get(first.id)?.rematchMatchIds.push(match.id);
            byPerson.get(second.id)?.rematchMatchIds.push(match.id);
          } else {
            playedPairs.add(pairKey);
          }
        }
      } else if (members.length === 5) {
        for (const member of members) {
          if (member.matchesCount > 3) {
            member.extraMatchIds = sortedMatches
              .filter((match) => member.matchIds.includes(match.id))
              .slice(3)
              .map((match) => match.id);
          }
        }
      }

      const displayNumberByMatchId = new Map(
        sortedMatches.map((match, index) => [match.id, index + 1] as const),
      );

      return {
        ...group,
        members,
        matches: sortedMatches,
        displayNumberByMatchId,
      };
    })
    .sort((a, b) => a.groupNumber - b.groupNumber);
}

function getScores(match: GroupMatch): [number | null, number | null] {
  const k = match.kumiteresult;
  const f = match.kataresult;
  if (k && (k.points_contender_1 != null || k.points_contender_2 != null)) {
    return [k.points_contender_1 ?? null, k.points_contender_2 ?? null];
  }
  if (f && (f.flags_contender_1 != null || f.flags_contender_2 != null)) {
    return [f.flags_contender_1 ?? null, f.flags_contender_2 ?? null];
  }
  return [null, null];
}

function getSpecialMatchInfo(
  group: GroupData,
  match: GroupMatch,
): { type?: "rematch" | "extra" } {
  if (
    group.members.length === 3 &&
    group.members.some((member) =>
      member.rematchMatchIds.includes(match.id),
    )
  ) {
    return { type: "rematch" };
  }

  const extraMembers =
    group.members.length === 5
      ? group.members.filter((member) =>
          member.extraMatchIds.includes(match.id),
        )
      : [];
  if (extraMembers.length > 0) {
    return { type: "extra" };
  }

  return {};
}

function ContenderLine(
  props: Readonly<{
    side: 1 | 2;
    dorsal?: string | null;
    person: ContenderInfo | null;
    score: number | null;
    isWinner: boolean;
    isLoser: boolean;
  }>,
) {
  return (
    <Box
      sx={(theme) => ({
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 1,
        py: 0.75,
        borderRadius: 2,
        border: "1px solid",
        borderColor: props.isWinner ? "success.main" : "transparent",
        bgcolor: props.isWinner
          ? alpha(
              theme.palette.success.main,
              theme.palette.mode === "dark" ? 0.2 : 0.1,
            )
          : undefined,
        opacity: props.isLoser ? 0.65 : props.person ? 1 : 0.5,
        transition: "all 0.2s ease",
      })}
    >
      <Box
        sx={{
          flexShrink: 0,
          width: 14,
          height: 14,
          borderRadius: "50%",
          border: "1px solid",
          borderColor: props.side === 1 ? "black" : "error.main",
          bgcolor: props.side === 1 ? "white" : "error.main",
        }}
      />
      <Avatar
        sx={{
          bgcolor: props.isWinner ? "success.main" : "grey.500",
          width: 28,
          height: 28,
          fontSize: 11,
        }}
      >
        {props.dorsal ?? "-"}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          noWrap
          fontWeight={props.isWinner ? 700 : 400}
        >
          {props.person?.full_name ?? "bye"}
        </Typography>
        {props.person && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {props.person.club}
          </Typography>
        )}
      </Box>
      <Typography variant="body1" fontWeight={props.isWinner ? 700 : 400}>
        {props.score ?? "-"}
      </Typography>
    </Box>
  );
}

function GroupMatchRow(
  props: Readonly<{
    match: GroupMatch;
    displayNumber: number;
    canEdit: boolean;
    onOpenMatch?: (matchId: number, edit: boolean) => void;
    mutation: any;
    specialLabel?: string;
    specialType?: "rematch" | "extra";
  }>,
) {
  const { t } = useTranslation();
  const { match } = props;
  const [score1, score2] = getScores(match);
  const winnerId = match.winner?.id ?? null;
  const finished = winnerId !== null && !match.ongoing;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        border: "1px solid",
        borderColor: match.ongoing ? "warning.main" : "divider",
        borderRadius: 3,
        p: 1.5,
      }}
    >
      <Box sx={{ minWidth: 56, textAlign: "center" }}>
        <Typography variant="caption" color="text.secondary">
          {t("groupsListing.matchLabel")}
        </Typography>
        <Typography variant="h6" lineHeight={1.1}>
          {props.displayNumber}
        </Typography>
        {props.specialLabel && (
          <Chip
            size="small"
            color={props.specialType === "rematch" ? "warning" : "info"}
            variant="outlined"
            label={props.specialLabel}
            sx={{ mt: 0.5, fontSize: 10, height: 20 }}
          />
        )}
        {match.ongoing && (
          <Chip
            size="small"
            color="warning"
            label="LIVE"
            sx={{ mt: 0.5, fontWeight: 700, fontSize: 11, height: 20 }}
          />
        )}
        {finished && (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label={t("groupsListing.finished")}
            sx={{ mt: 0.5, fontSize: 11, height: 20 }}
          />
        )}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <ContenderLine
          side={1}
          dorsal={match.contender_1_dorsal}
          person={match.contender_1}
          score={score1}
          isWinner={winnerId !== null && winnerId === match.contender_1?.id}
          isLoser={finished && winnerId !== match.contender_1?.id}
        />
        <ContenderLine
          side={2}
          dorsal={match.contender_2_dorsal}
          person={match.contender_2}
          score={score2}
          isWinner={winnerId !== null && winnerId === match.contender_2?.id}
          isLoser={finished && winnerId !== match.contender_2?.id}
        />
      </Box>
      {props.onOpenMatch && (
        <Grid container direction={"column"}>
          {props.canEdit && (
            <>
              <Tooltip title={t("groupsListing.editMatch")} placement="left">
                <IconButton
                  size="small"
                  color="warning"
                  onClick={() => props.onOpenMatch!(match.id, true)}
                >
                  <Settings fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip
                title={
                  match.ongoing
                    ? t("groupsListing.removeFromLive")
                    : t("groupsListing.putInLive")
                }
                placement="top"
              >
                <span>
                  <IconButton
                    size="small"
                    color={match.ongoing ? "error" : "success"}
                    onClick={() => {
                      if (match.ongoing) {
                        props.mutation.mutate({
                          matchId: Number(match.id),
                          data: { ongoing: false },
                        });
                      } else {
                        props.mutation.mutate({
                          matchId: Number(match.id),
                          data: { ongoing: true },
                        });
                      }
                    }}
                  >
                    <LiveTv />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          )}

          <Tooltip title={t("groupsListing.viewMatch")} placement="left">
            <IconButton
              size="small"
              color="info"
              onClick={() => props.onOpenMatch!(match.id, false)}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
        </Grid>
      )}
    </Box>
  );
}

export default function GroupsListing(
  props: Readonly<{
    matches: GroupMatch[] | undefined;
    canEdit?: boolean;
    onOpenMatch?: (matchId: number, edit: boolean) => void;
    userRole: string;
  }>,
) {
  const groups = useMemo(
    () => buildGroups(props.matches ?? []),
    [props.matches],
  );
  const { t } = useTranslation();
  const [expandedGroupId, setExpandedGroupId] = useState<number | null>(null);

  const patchOngoingMatch = drawsHooks.usePatchMatch(props.userRole);

  if (groups.length === 0) {
    return (
      <Grid my={3} container justifyContent="center" size={12} width={"100%"}>
        <Card
          variant="outlined"
          sx={{ borderColor: "divider", borderRadius: 3, width: "100%" }}
        >
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 1,
              py: { xs: 2, sm: 3 },
            }}
          >
            <Typography color="text.secondary">
              {t("groupsListing.noGroups")}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    );
  }

  return (
    <Grid container spacing={3} m={{ xs: 2, md: 4 }}>
      {groups.map((group) => {
        const expanded = expandedGroupId === group.groupId;

        // Clubs that appear more than once in the group (clashes the draw could not avoid)
        const clubCount = new Map<string, number>();
        group.members.forEach((m) =>
          clubCount.set(m.person.club, (clubCount.get(m.person.club) ?? 0) + 1),
        );

        const hasLive = group.matches.some((m) => m.ongoing);

        return (
          <Grid
            key={group.groupId}
            size={expanded ? 12 : { xs: 12, md: 6, xl: 4 }}
          >
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardHeader
                sx={(theme) => ({
                  bgcolor: alpha(
                    theme.palette.error.main,
                    theme.palette.mode === "dark" ? 0.18 : 0.08,
                  ),
                })}
                avatar={<Groups />}
                title={t("groupsListing.group", {
                  number: group.groupNumber,
                })}
                subheader={`${t("groupsListing.athlete", {
                  count: group.members.length,
                })} · ${t("groupsListing.match", {
                  count: group.matches.length,
                })}`}
                slotProps={{
                  title: { fontWeight: "bold", fontSize: "larger" },
                }}
                action={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {hasLive && (
                      <Chip
                        size="small"
                        color="warning"
                        label="LIVE"
                        sx={{ fontWeight: 700 }}
                      />
                    )}
                    <Tooltip
                      title={
                        expanded
                          ? t("groupsListing.closeMatches")
                          : t("groupsListing.openMatches")
                      }
                      placement="left"
                    >
                      <IconButton
                        aria-label={
                          expanded
                            ? t("groupsListing.closeMatches")
                            : t("groupsListing.openMatches")
                        }
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedGroupId(expanded ? null : group.groupId)
                        }
                      >
                        {expanded ? (
                          <CloseFullscreen fontSize="small" />
                        ) : (
                          <OpenInFull fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>
                  </Box>
                }
              />
              <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                <List disablePadding>
                  {group.members.map((member, index) => {
                    const clashes =
                      (clubCount.get(member.person.club) ?? 0) > 1;
                    return (
                      <Box key={member.person.id}>
                        {index > 0 && <Divider component="li" />}
                        <ListItem
                          secondaryAction={
                            <Chip
                              size="small"
                              variant={clashes ? "filled" : "outlined"}
                              color={clashes ? "warning" : "default"}
                              label={member.person.club}
                            />
                          }
                        >
                          <ListItemAvatar>
                            <Avatar
                              sx={{
                                bgcolor: "error.main",
                                width: 36,
                                height: 36,
                                fontSize: 13,
                              }}
                            >
                              {member.dorsal ?? "-"}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={member.person.full_name}
                            secondary={
                              <Typography
                                component="div"
                                variant="body2"
                                color="text.secondary"
                              >
                                <Stack spacing={0.5} mt={0.5}>
                                  <Typography
                                    component="span"
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {t("groupsListing.match", {
                                      count: member.matchesCount,
                                    })}
                                  </Typography>
                                  {member.rematchMatchIds.length > 0 && (
                                    <Chip
                                      size="small"
                                      color="warning"
                                      variant="outlined"
                                      label={t(
                                        "groupsListing.rematchMatches",
                                        {
                                          matches: member.rematchMatchIds
                                            .map(
                                              (matchId) =>
                                                `#${
                                                  group.displayNumberByMatchId.get(
                                                    matchId,
                                                  ) ?? "?"
                                                }`,
                                            )
                                            .join(", "),
                                        },
                                      )}
                                      sx={{ alignSelf: "flex-start" }}
                                    />
                                  )}
                                  {member.extraMatchIds.length > 0 && (
                                    <Chip
                                      size="small"
                                      color="info"
                                      variant="outlined"
                                      label={t(
                                        "groupsListing.extraMatchMatches",
                                        {
                                          matches: member.extraMatchIds
                                            .map(
                                              (matchId) =>
                                                `#${
                                                  group.displayNumberByMatchId.get(
                                                    matchId,
                                                  ) ?? "?"
                                                }`,
                                            )
                                            .join(", "),
                                        },
                                      )}
                                      sx={{ alignSelf: "flex-start" }}
                                    />
                                  )}
                                </Stack>
                              </Typography>
                            }
                            sx={{ pr: 12 }}
                          />
                        </ListItem>
                      </Box>
                    );
                  })}
                </List>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                  <Divider />
                  <Box sx={{ p: 2 }}>
                    <Grid container spacing={2}>
                      {group.matches.map((match, index) => {
                        const specialMatchInfo = getSpecialMatchInfo(
                          group,
                          match,
                        );

                        return (
                          <Grid key={match.id} size={{ xs: 12, lg: 6 }}>
                            <GroupMatchRow
                              match={match}
                              displayNumber={index + 1}
                              canEdit={Boolean(props.canEdit)}
                              onOpenMatch={props.onOpenMatch}
                              mutation={patchOngoingMatch}
                              specialLabel={
                                specialMatchInfo.type === "rematch"
                                  ? t("groupsListing.rematch")
                                  : specialMatchInfo.type === "extra"
                                    ? t("groupsListing.extraMatch")
                                    : undefined
                              }
                              specialType={specialMatchInfo.type}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}

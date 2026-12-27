import { EmojiEvents } from "@mui/icons-material";
import { Avatar, Box, Card, Chip, Grid, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

const SingleContenderCard = (props: {
  contenderNumber: number;
  roundNumber: number;
  matchNumber: number;
  isWinner: boolean;
  points: number;
  contenderInfo: any;
  isMatchFinished: boolean;
  ongoing: boolean;
  isFirstRound?: boolean;
  rank?: number;
  dorsal?: string;
  actions?: ReactNode;
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isWinner = props.isMatchFinished && props.isWinner;
  const isLoser = props.isMatchFinished && !props.isWinner;
  const ongoingBackground = alpha(
    theme.palette.warning.main,
    theme.palette.mode === "dark" ? 0.16 : 0.1,
  );
  const ongoingShadow = alpha(
    theme.palette.warning.main,
    theme.palette.mode === "dark" ? 0.35 : 0.3,
  );
  const ongoingPulse = alpha(theme.palette.warning.main, 0.12);

  return (
    <Card
      variant="outlined"
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1.5,
        px: 1,
        pt: 0.75,
        borderRadius: 2,
        borderColor: props.ongoing
          ? "warning.main"
          : isWinner
            ? "success.main"
            : "divider",
        bgcolor: props.ongoing
          ? ongoingBackground
          : isWinner
            ? alpha(
                theme.palette.success.main,
                theme.palette.mode === "dark" ? 0.2 : 0.1,
              )
            : undefined,
        opacity: isLoser ? 0.65 : 1,
        transition: "all 0.2s ease",
        boxShadow: props.ongoing ? `0 0 0 3px ${ongoingShadow}` : undefined,
        animation: props.ongoing ? "pulse 2s infinite" : undefined,
        "@keyframes pulse": {
          "0%, 100%": { boxShadow: `0 0 0 3px ${ongoingShadow}` },
          "50%": { boxShadow: `0 0 0 6px ${ongoingPulse}` },
        },
      }}
    >
      {props.ongoing && (
        <Grid container size={12}>
          <Box
            sx={{
              width: "fit-content",
              bgcolor: "#f59e0b",
              color: "white",
              fontSize: 10,
              fontWeight: 700,
              px: 1,
              py: 0.5,
              borderRadius: 1,
              letterSpacing: 1,
            }}
          >
            LIVE
          </Box>
        </Grid>
      )}
      <Grid container size={12} alignItems={"center"} spacing={2} px={1}>
        <Box
          sx={{
            flexShrink: 0,
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: "1px solid",
            borderColor: props.contenderNumber === 1 ? "black" : "error.main",
            bgcolor: props.contenderNumber === 1 ? "white" : "error.main",
          }}
        />

        {props.dorsal && (
          <Avatar
            sx={{
              bgcolor: isWinner ? "success.main" : "grey.600",
              width: 28,
              height: 28,
              fontSize: 11,
            }}
          >
            {props.dorsal}
          </Avatar>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" noWrap fontWeight={isWinner ? 700 : 400}>
            {props.contenderInfo?.full_name ??
              (props.isFirstRound ? "bye" : "TBD")}
          </Typography>
          {props.contenderInfo?.club && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {props.contenderInfo.club}
            </Typography>
          )}
        </Box>
        {isWinner && props.roundNumber === 0 && props.matchNumber === 1 && (
          <EmojiEvents sx={{ color: "success.main" }} />
        )}
        {props.rank != null && (
          <Chip
            size="small"
            label={t("matchCard.provisionalRank", {
              count: props.rank,
              ordinal: true,
            })}
          />
        )}
        <Typography
          mr={1}
          variant="h6"
          sx={{ minWidth: 24, textAlign: "right" }}
          fontWeight={isWinner ? 900 : undefined}
        >
          {props.points === 99 ? "-" : props.points}
        </Typography>
        {props.actions}
      </Grid>
    </Card>
  );
};

export default SingleContenderCard;

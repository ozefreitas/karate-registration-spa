import { Settings, LiveTv, Visibility } from "@mui/icons-material";
import { Grid, IconButton, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";

type MatchActionsProps = {
  canEdit: boolean; // replaces the userRole includes() check
  ongoing: boolean;
  liveDisabled?: boolean;
  onEdit: () => void;
  onToggleLive: () => void;
  onView: () => void;
  viewDisabled?: boolean;
};

export default function MatchActions({
  canEdit,
  ongoing,
  liveDisabled,
  viewDisabled,
  onEdit,
  onToggleLive,
  onView,
}: MatchActionsProps) {
  const { t } = useTranslation();
  return (
    <Grid container direction="column" p={1}>
      {canEdit && (
        <>
          <Tooltip title={t("groupsListing.editMatch")} placement="top">
            <span>
              <IconButton size="small" color="warning" onClick={onEdit}>
                <Settings />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip
            title={ongoing ? t("groupsListing.removeFromLive") : t("groupsListing.putInLive")}
            placement="right"
          >
            <span>
              <IconButton
                size="small"
                color={ongoing ? "error" : "success"}
                disabled={liveDisabled}
                onClick={onToggleLive}
              >
                <LiveTv />
              </IconButton>
            </span>
          </Tooltip>
        </>
      )}
      <Tooltip title={t("groupsListing.viewMatch")}>
        <span>
          <IconButton
            size="small"
            color="info"
            disabled={viewDisabled}
            onClick={onView}
          >
            <Visibility />
          </IconButton>
        </span>
      </Tooltip>
    </Grid>
  );
}

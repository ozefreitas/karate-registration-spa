import { Settings, LiveTv, Visibility } from "@mui/icons-material";
import { Grid, IconButton, Tooltip } from "@mui/material";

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
  return (
    <Grid container direction="column" p={1}>
      {canEdit && (
        <>
          <Tooltip title="Fazer Alterações" placement="top">
            <span>
              <IconButton size="small" color="warning" onClick={onEdit}>
                <Settings />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip
            title={ongoing ? "Remover de Direto" : "Pôr em Direto"}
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
      <Tooltip title="Consultar">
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

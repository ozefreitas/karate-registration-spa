import { LiveTv, Settings, Visibility } from "@mui/icons-material";
import { Box, IconButton, Tooltip } from "@mui/material";

export default function ContenderCardActions(
  props: Readonly<{
    canEdit: boolean;
    ongoing: boolean;
    viewDisabled: boolean;
    onEdit: () => void;
    onToggleLive: () => void;
    onView: () => void;
  }>,
) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-evenly",
      }}
    >
      {props.canEdit && (
        <>
          <Tooltip title="Fazer Alterações" placement="top">
            <span>
              <IconButton
                size="small"
                aria-label="Fazer Alterações"
                onClick={props.onEdit}
              >
                <Settings />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip
            title={props.ongoing ? "Remover de Direto" : "Pôr em Direto"}
            placement="top"
          >
            <span>
              <IconButton
                size="small"
                aria-label={props.ongoing ? "Remover de Direto" : "Pôr em Direto"}
                color={props.ongoing ? "error" : "success"}
                onClick={props.onToggleLive}
              >
                <LiveTv />
              </IconButton>
            </span>
          </Tooltip>
        </>
      )}
      <Tooltip title="Consultar" placement="top">
        <span>
          <IconButton
            size="small"
            aria-label="Consultar"
            disabled={props.viewDisabled}
            onClick={props.onView}
          >
            <Visibility />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}

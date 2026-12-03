import {
  Grid,
  Card,
  CardHeader,
  CardActions,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Tooltip,
  Box,
  CircularProgress,
  Typography,
  Chip,
  CardContent,
} from "@mui/material";
import { SportsMma } from "@mui/icons-material";
import InfoButton from "../Buttons/InfoButton";
import { useNavigate } from "react-router-dom";
import { eventsHooks } from "../../hooks";
import AddButton from "../Buttons/AddButton";
import { EncounterOptions } from "../../config";

export default function NextEventHomeComponent(
  props: Readonly<{ userRole: string }>,
) {
  const navigate = useNavigate();
  const {
    data: nextCompData,
    isLoading: isNextCompLoading,
    error: nextCompError,
  } = eventsHooks.useFetchNextEventData();

  return (
    <Grid size={12}>
      <Card>
        <CardHeader
          sx={{ p: 2 }}
          title={
            <Grid container alignItems={"center"} gap={2}>
              <Grid
                container
                justifyContent={"center"}
                alignItems={"center"}
                color={"#fff"}
                bgcolor={"#1976d2"}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                }}
              >
                <SportsMma sx={{ fontSize: 18 }} />
              </Grid>
              <Typography variant="h6" fontWeight={"bold"}>
                Próximo Evento
              </Typography>
            </Grid>
          }
        ></CardHeader>
        <CardContent sx={{ pt: 0 }}>
          {isNextCompLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <CircularProgress />
            </Box>
          ) : nextCompError ? (
            <ListItem sx={{ m: 0 }}>
              <ListItemButton disabled sx={{ m: 0, pb: 0 }}>
                <ListItemText
                  primary={"Ocorreu um erro a procurar o próximo Evento."}
                />
              </ListItemButton>
            </ListItem>
          ) : nextCompData ? (
            <ListItem sx={{ m: 0, pb: 0 }}>
              <Tooltip title={"Consultar"}>
                <span style={{ width: "100%" }}>
                  <ListItemButton
                    sx={{
                      minWidth: 0,
                    }}
                    onClick={() => navigate(`events/${nextCompData?.id}/`)}
                  >
                    <ListItemIcon>
                      <SportsMma></SportsMma>
                    </ListItemIcon>
                    <ListItemText
                      sx={{
                        overflowX: "auto",
                        whiteSpace: "nowrap",
                        minWidth: 0,
                        "&::-webkit-scrollbar": {
                          height: 0,
                        },
                        maskImage:
                          "linear-gradient(to right, black 85%, transparent 100%)",
                      }}
                      primary={
                        <Grid
                          container
                          alignItems="center"
                          spacing={2}
                          pr={5}
                          wrap="nowrap"
                          sx={{
                            width: "max-content",
                          }}
                        >
                          <Typography>{nextCompData?.name}</Typography>
                          {nextCompData?.has_registrations ? (
                            <Chip
                              size={"small"}
                              variant="outlined"
                              color={
                                nextCompData?.is_open
                                  ? "success"
                                  : nextCompData?.is_retification
                                    ? "warning"
                                    : "error"
                              }
                              label={
                                nextCompData?.is_open
                                  ? "Inscrições Abertas"
                                  : nextCompData?.is_retification
                                    ? "Periodo Retificalções"
                                    : "Inscrições Encerradas"
                              }
                            ></Chip>
                          ) : null}
                          <Chip
                            size={"small"}
                            label={nextCompData?.season}
                            variant="outlined"
                          ></Chip>
                          <Chip
                            size={"small"}
                            label={
                              EncounterOptions.find(
                                (item) =>
                                  item.value === nextCompData?.encounter_type,
                              )?.label
                            }
                            variant="outlined"
                          ></Chip>
                          {nextCompData?.has_any_team ? (
                            <Chip
                              size={"small"}
                              label="Equipas"
                              variant="outlined"
                            ></Chip>
                          ) : null}
                        </Grid>
                      }
                    />
                  </ListItemButton>
                </span>
              </Tooltip>
            </ListItem>
          ) : (
            <Grid container size={12} justifyContent={"center"} my={1}>
              <Typography variant="body2" color="textDisabled">
                Não há Eventos disponíveis
              </Typography>
            </Grid>
          )}
        </CardContent>
        <CardActions
          sx={{
            justifyContent:
              props.userRole === "main_admin" ? "space-between" : "flex-end",
            p: 2,
            pt: 0,
            display: "flex",
          }}
        >
          {props.userRole === "main_admin" ? (
            <AddButton
              label="Adicionar"
              to="events/new_event/"
              size="small"
              borderless
            ></AddButton>
          ) : null}
          <InfoButton
            label="Ver Todos"
            to="events/"
            size="small"
            borderless
          ></InfoButton>
        </CardActions>
      </Card>
    </Grid>
  );
}

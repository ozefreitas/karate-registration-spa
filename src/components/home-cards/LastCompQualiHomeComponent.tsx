import {
  Grid,
  Card,
  CardHeader,
  CardActions,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Tooltip,
  Typography,
  CircularProgress,
  Chip,
} from "@mui/material";
import { EmojiEvents, ExpandMore } from "@mui/icons-material";
import InfoButton from "../Buttons/InfoButton";
import { useNavigate } from "react-router-dom";
import { eventsHooks, classificationsHooks } from "../../hooks";
import { useTranslation } from "react-i18next";

export default function LastCompQualiHomeComponent(
  props: Readonly<{ userRole: string }>,
) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: lastCompData } = eventsHooks.useFetchLastEvent(props.userRole);

  const { data: lastCompQualiData, isLoading: isLastCompQualiLoading } =
    classificationsHooks.useFetchLastEventClassifications(props.userRole);

  return (
    <Grid size={12}>
      <Card>
        <CardHeader
          sx={{ p: 2 }}
          title={
            <Grid container alignItems={"center"} gap={2} size={12}>
              <Grid
                container
                justifyContent={"center"}
                alignItems={"center"}
                size={2}
                color={"#fff"}
                bgcolor={"#1976d2"}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                }}
              >
                <EmojiEvents sx={{ fontSize: 18 }} />
              </Grid>
              <Grid size={10} container direction={"column"}>
                <Typography variant="h6" fontWeight={"bold"}>
                  {t("home.latestClassifications")}
                </Typography>
                <Typography>{lastCompData?.name}</Typography>
              </Grid>
            </Grid>
          }
        ></CardHeader>
        <CardContent sx={{ pt: 0 }}>
          {isLastCompQualiLoading ? (
            <Grid
              container
              justifyContent={"center"}
              alignItems={"center"}
              my={3}
            >
              <CircularProgress />
            </Grid>
          ) : lastCompQualiData?.length === 0 ? (
            <Grid container size={12} justifyContent={"center"} my={1}>
              <Typography variant="body2" color="textDisabled">
                {t("home.classificationsUnavailable")}
              </Typography>
            </Grid>
          ) : (
            lastCompQualiData?.map((bracket, index: any) => (
              <Accordion
                elevation={2}
                key={index}
                sx={{ m: 2, borderRadius: 16 }}
              >
                <AccordionSummary sx={{ pl: 4 }} expandIcon={<ExpandMore />}>
                  <Typography component="span">
                    {bracket.bracket.name}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pl: 2, mb: 1 }}>
                  <List sx={{ m: 0, p: 0 }}>
                    {bracket.classifications?.map((item: any, index: any) => (
                      <ListItem key={index} sx={{ m: 0, py: 0 }}>
                        <Tooltip title={t("home.view")}>
                          <span style={{ width: "100%" }}>
                            <ListItemButton
                              onClick={() =>
                                navigate(`members/${item.person.id}/`)
                              }
                              sx={{ m: 0 }}
                            >
                              <ListItemText
                                primary={
                                  <Grid
                                    container
                                    spacing={2}
                                    alignItems={"center"}
                                  >
                                    <Typography>
                                      {item.place === 1
                                        ? "🥇"
                                        : item.place === 2
                                          ? "🥈"
                                          : "🥉"}{" "}
                                      {item.person.full_name}
                                    </Typography>
                                    <Chip label={item.person.club}></Chip>
                                  </Grid>
                                }
                              />
                            </ListItemButton>
                          </span>
                        </Tooltip>
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))
          )}
          {props.userRole === "free_club" ? (
            <ListItem sx={{ m: 0 }}>
              <ListItemButton disabled sx={{ m: 0, pb: 0 }}>
                <ListItemText
                  primary={
                    t("home.subscriptionRequired")
                  }
                />
              </ListItemButton>
            </ListItem>
          ) : null}
        </CardContent>
        <CardActions
          sx={{
            justifyContent: "flex-end",
            p: 2,
            pt: 0,
            display: "flex",
          }}
        >
          {props.userRole === "free_club" ? null : (
            <InfoButton
              label={t("home.viewAllResults")}
              to="classifications/"
              size="small"
              borderless
            ></InfoButton>
          )}
        </CardActions>
      </Card>
    </Grid>
  );
}

import {
  Card,
  CardHeader,
  CardContent,
  Grid,
  Typography,
  Accordion,
  AccordionDetails,
  AccordionSummary,
} from "@mui/material";
import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { ExpandMore } from "@mui/icons-material";
import PageInfoCard from "../../components/info-cards/PageInfoCard";

export default function HelpPage() {
  const { t } = useTranslation();

  return (
    <div>
      <PageInfoCard
        description={t("help.description")}
        title={t("help.title")}
      ></PageInfoCard>

      <Grid container size={12}>
        <Grid size={6}>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.account.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.account.buttons")} <br />
                {t("help.account.username")}
                <br />{t("help.account.loginNote")}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.members.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.members.intro")}<p></p>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.members.formTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Trans i18nKey="help.members.form" components={{ formPage: <Link to="/members/new_member/" /> }} />
                  </AccordionDetails>
                </Accordion>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.members.listTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {t("help.members.list")}
                  </AccordionDetails>
                </Accordion>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.members.profileTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {t("help.members.profile")}
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.teams.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.teams.intro")}<p></p>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.teams.formTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Trans i18nKey="help.teams.form" components={{ formPage: <Link to="/teams/new_team/" /> }} />
                  </AccordionDetails>
                </Accordion>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.teams.listTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {t("help.teams.list")}
                  </AccordionDetails>
                </Accordion>
                <Accordion sx={{ m: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: "bold" }}
                      component="span"
                    >
                      {t("help.teams.profileTitle")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {t("help.teams.profile")}
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.classifications.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.classifications.text")}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        <Grid size={6}>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.subscription.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                <Trans i18nKey="help.subscription.intro" components={{ brand: <i />, name: <strong />, plan: <i /> }} />
                <p></p>
                <Trans i18nKey="help.subscription.plans" components={{ pricing: <Link to="/pricing" /> }} /> <br /> {t("help.subscription.upgrade")}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.home.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.home.intro")} <br />
                {t("help.home.notificationTypes")}
                <ul>
                  <li>{t("help.home.types.memberCreated")}</li>
                  <li>{t("help.home.types.rateEvent")}</li>
                  <li>{t("help.home.types.registrationsClosing")}</li>
                  <li>{t("help.home.types.registrationsClosed")}</li>
                  <li>{t("help.home.types.registrationsOpen")}</li>
                  <li>{t("help.home.types.classificationsAvailable")}</li>
                  <li>{t("help.home.types.administrative")}</li>
                  <li>{t("help.home.types.system")}</li>
                  <li>{t("help.home.types.payments")}</li>
                  <li>{t("help.home.types.danger")}</li>
                </ul>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.registrations.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.registrations.text")}
              </CardContent>
            </Card>
          </Grid>
          <Grid size={12}>
            <Card sx={{ m: 2 }}>
              <CardHeader
                title={t("help.events.title")}
                sx={{
                  "& .MuiCardHeader-title": {
                    fontWeight: "bold",
                  },
                }}
              ></CardHeader>
              <CardContent>
                {t("help.events.intro")}
                <ul>
                  <li>{t("help.events.location")}</li>
                  <li>{t("help.events.registrationStart")}</li>
                  <li>{t("help.events.registrationEnd")}</li>
                  <li>{t("help.events.rectificationEnd")}</li>
                  <li>{t("help.events.date")}</li>
                </ul>
                {t("help.events.details")}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>
      <Grid size={12} mt={5} container gap={2} justifyContent={"center"}>
        <Link to={"/contacts/"}>{t("help.contacts")}</Link>.
        <Link to={"/feedback/"}>{t("help.feedback")}</Link>
      </Grid>
    </div>
  );
}

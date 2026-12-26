import { useAuth } from "../../access/GlobalAuthProvider";
import { Grid } from "@mui/material";
import NextEventHomeComponent from "../../components/home-cards/NextEventHomeComponent";
import LastCompQualiHomeComponent from "../../components/home-cards/LastCompQualiHomeComponent";
import ClubStats from "../../components/home-cards/ClubStats";
import MemberRequestsCard from "../../components/Admin/MemberRequestsCard";
import { useNavigate } from "react-router-dom";
import MissingQuotasCard from "../../components/Admin/MissingQuotasCard";

export default function AdminHomePage() {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <Grid container size={12} spacing={2} mx={{ xs: 1, sm: 2 }} mt={5}>
      <Grid size={{ xs: 12, md: 6 }}>
        <NextEventHomeComponent
          userRole={userRole}
        ></NextEventHomeComponent>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <LastCompQualiHomeComponent
          userRole={userRole}
        ></LastCompQualiHomeComponent>
      </Grid>
      <Grid size={{ xs: 12, lg: 6 }}>
        <MissingQuotasCard
          year={currentYear}
          onResolve={() => navigate(`/payment_manager/?year=${currentYear}`)}
        />
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <MemberRequestsCard
          onResolve={() => navigate("/settings/?section=members_manager")}
        ></MemberRequestsCard>
      </Grid>
      <Grid container size={12}>
        <ClubStats></ClubStats>
      </Grid>
    </Grid>
  );
}

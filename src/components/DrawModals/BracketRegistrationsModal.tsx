import {
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { drawsHooks } from "../../hooks";
import AllUseTable from "../Table/AllUseTable";
import { useTranslation } from "react-i18next";

const memberColumns = [
  { key: "full_name", label: "draw.columns.name" },
  { key: "gender", label: "draw.columns.gender" },
  { key: "username", label: "draw.columns.club" },
  { key: "age", label: "draw.columns.age" },
  { key: "weight", label: "draw.columns.weightKg" },
];

const teamColumns = [
  { key: "athlete1", label: "draw.columns.athlete1" },
  { key: "athlete2", label: "draw.columns.athlete2" },
  { key: "athlete3", label: "draw.columns.athlete3" },
  { key: "gender", label: "draw.columns.gender" },
  { key: "club", label: "draw.columns.club" },
];

type BracketRegistrationsModalProps = Readonly<{
  isOpen: boolean;
  handleClose: () => void;
  bracketId: number;
  bracketName: string;
  isTeam: boolean;
  userRole: string;
}>;

export default function BracketRegistrationsModal(
  props: BracketRegistrationsModalProps,
) {
  const { t } = useTranslation();
  const membersQuery = drawsHooks.useMembersPerBracketData(
    props.isTeam ? 0 : props.bracketId,
  );
  const teamsQuery = drawsHooks.useTeamsPerBracketData(
    props.isTeam ? props.bracketId : 0,
  );
  const isLoading = props.isTeam
    ? teamsQuery.isLoading
    : membersQuery.isLoading;
  const hasError = props.isTeam ? teamsQuery.isError : membersQuery.isError;
  const refetch = props.isTeam ? teamsQuery.refetch : membersQuery.refetch;
  const memberRows = membersQuery.data?.map((member) => ({
    id: member.id,
    full_name: member.full_name,
    gender: member.gender === "Masculino" ? "M" : "F",
    username: member.club,
    age: member.age,
    weight: member.weight ?? "N/A",
  }));
  const teamRows = teamsQuery.data?.map((team) => ({
    id: team.id,
    athlete1: team.athlete1?.full_name ?? "N/A",
    athlete2: team.athlete2?.full_name ?? "N/A",
    athlete3: team.athlete3?.full_name ?? "N/A",
    gender: team.gender,
    club: team.club,
  }));
  const rows = props.isTeam ? (teamRows ?? []) : (memberRows ?? []);
  const columns = (props.isTeam ? teamColumns : memberColumns).map(
    (column) => ({ ...column, label: t(column.label) }),
  );

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      handleModalClose={props.handleClose}
      title={props.bracketName}
      subheader={t("draw.registrations.subheader")}
      chipName={t(props.isTeam ? "draw.teams" : "draw.athletes")}
      onSubmit={props.handleClose}
      size="md"
      hideConfirm
    >
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      ) : hasError ? (
        <Box sx={{ py: 3, textAlign: "center" }}>
          <Typography color="error" mb={1}>
            {t("draw.registrations.loadError")}
          </Typography>
          <Button onClick={() => refetch()}>{t("draw.registrations.retry")}</Button>
        </Box>
      ) : (
        <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
          <AllUseTable
            type={props.isTeam ? "Equipas" : "Atletas"}
            data={rows}
            count={rows.length}
            columnsHeaders={columns}
            actions={false}
            selection={false}
            userRole={props.userRole}
          />
        </Box>
      )}
    </InfoBaseModal>
  );
}

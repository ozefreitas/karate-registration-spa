import {
  Avatar,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { Clear, Edit, Update } from "@mui/icons-material";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../access/GlobalAuthProvider";
import { RoleOptions, TierOptions } from "../../config";
import PageInfoCard from "../../components/info-cards/PageInfoCard";
import FormCard from "../../dashboard/FormCard";
import stringAvatar from "../../dashboard/utils/avatarColor";
import { adminHooks } from "../../hooks";
import type { UserDetail } from "../../openapi";

type ChildAccountFormData = {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  email_contact: string;
  contact: string;
  cellphone_number: string;
  address: string;
  role: string;
  tier: string;
  bio: string;
};

type ChildAccountTextField = Exclude<
  keyof ChildAccountFormData,
  "role" | "tier" | "bio"
>;

const textFields: {
  name: ChildAccountTextField;
  label: string;
  type?: "text" | "email" | "number";
}[] = [
  { name: "username", label: "Nome de utilizador" },
  { name: "email", label: "Email", type: "email" },
  { name: "first_name", label: "Primeiro nome" },
  { name: "last_name", label: "Último nome" },
  { name: "email_contact", label: "Email de contacto", type: "email" },
  { name: "contact", label: "Contacto telefónico", type: "number" },
  { name: "cellphone_number", label: "Contacto pessoal", type: "number" },
  { name: "address", label: "Morada" },
];

const getFormData = (account: UserDetail): ChildAccountFormData => ({
  username: account.username,
  email: account.email,
  first_name: account.first_name ?? "",
  last_name: account.last_name ?? "",
  email_contact: account.email_contact ?? "",
  contact: account.contact?.toString() ?? "",
  cellphone_number: account.cellphone_number?.toString() ?? "",
  address: account.address ?? "",
  role: account.role,
  tier: account.tier,
  bio: account.bio ?? "",
});

export default function ProfileDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    data: account,
    isLoading,
    isError,
    refetch,
  } = adminHooks.useFetchChildAccountData(id);
  const updateAccount = adminHooks.useUpdateChildAccountData();
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<ChildAccountFormData | null>(null);
  const isMainAdmin = user?.role === "main_admin";
  const currentFormData = account ? (formData ?? getFormData(account)) : null;

  const handleFieldChange = (
    field: keyof ChildAccountFormData,
    value: string,
  ) => {
    setFormData((current) =>
      current ? { ...current, [field]: value } : current,
    );
  };

  const handleEdit = () => {
    if (!account || !isMainAdmin) return;
    setFormData(getFormData(account));
    setIsEditMode(true);
  };

  const handleCancel = () => {
    setFormData(null);
    setIsEditMode(false);
  };

  const handleSave = () => {
    if (!account || !currentFormData || !isMainAdmin) return;
    updateAccount.mutate(
      { id: account.id, data: currentFormData },
      {
        onSuccess: () => {
          setFormData(null);
          setIsEditMode(false);
        },
      },
    );
  };

  const roleLabel =
    RoleOptions.find((option) => option.value === account?.role)?.label ??
    account?.role ??
    "";
  const tierLabel =
    TierOptions.find((option) => option.value === account?.tier)?.label ??
    account?.tier ??
    "";

  return (
    <Grid>
      <PageInfoCard
        description="Consulte as informações do perfil desta conta associada."
        title={account?.username ?? "Detalhes da conta"}
      />
      <Grid container spacing={2} mx={{ xs: 1, sm: 2, md: 4 }}>
        {isLoading ? (
          <Grid container size={12} justifyContent="center" py={4}>
            <CircularProgress />
          </Grid>
        ) : isError || !account || !currentFormData ? (
          <Grid
            container
            size={12}
            alignItems="center"
            justifyContent="space-between"
            p={2}
          >
            <Typography color="error">
              Não foi possível carregar os detalhes desta conta.
            </Typography>
            <Button onClick={() => refetch()}>Tentar novamente</Button>
          </Grid>
        ) : (
          <>
            <FormCard title="Informações da conta">
              <Grid
                container
                size={12}
                spacing={3}
                alignItems="center"
                p={{ xs: 1, sm: 2 }}
              >
                <Grid
                  container
                  size={{ xs: 12, md: 3 }}
                  justifyContent="center"
                >
                  <Avatar
                    src={account.profile_image || undefined}
                    {...stringAvatar(account.username, 140)}
                  />
                </Grid>
                <Grid container size={{ xs: 12, md: 9 }} spacing={2}>
                  {isMainAdmin && (
                    <Grid
                      container
                      size={12}
                      justifyContent="flex-end"
                      spacing={1}
                    >
                      {isEditMode ? (
                        <>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<Update />}
                            onClick={handleSave}
                            disabled={updateAccount.isPending}
                          >
                            Atualizar
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="inherit"
                            startIcon={<Clear />}
                            onClick={handleCancel}
                            disabled={updateAccount.isPending}
                          >
                            Cancelar
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="small"
                          variant="contained"
                          color="warning"
                          startIcon={<Edit />}
                          onClick={handleEdit}
                        >
                          Editar
                        </Button>
                      )}
                    </Grid>
                  )}
                  {textFields.map(({ name, label, type }) => (
                    <Grid key={name} size={{ xs: 12, sm: 6 }}>
                      <TextField
                        label={label}
                        type={type ?? "text"}
                        value={currentFormData[name]}
                        onChange={(event) =>
                          handleFieldChange(name, event.target.value)
                        }
                        fullWidth
                        slotProps={{
                          input: {
                            readOnly: !isEditMode || updateAccount.isPending,
                          },
                        }}
                      />
                    </Grid>
                  ))}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isEditMode ? (
                      <TextField
                        select
                        label="Função"
                        value={currentFormData.role}
                        onChange={(event) =>
                          handleFieldChange("role", event.target.value)
                        }
                        fullWidth
                        disabled={updateAccount.isPending}
                      >
                        {RoleOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <TextField
                        label="Função"
                        value={roleLabel}
                        fullWidth
                        slotProps={{ input: { readOnly: true } }}
                      />
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {isEditMode ? (
                      <TextField
                        select
                        label="Plano"
                        value={currentFormData.tier}
                        onChange={(event) =>
                          handleFieldChange("tier", event.target.value)
                        }
                        fullWidth
                        disabled={updateAccount.isPending}
                      >
                        {TierOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <TextField
                        label="Plano"
                        value={tierLabel}
                        fullWidth
                        slotProps={{ input: { readOnly: true } }}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>
            </FormCard>
            <FormCard title="Bio">
              <Grid size={12} p={1}>
                <TextField
                  label="Bio"
                  value={currentFormData.bio}
                  onChange={(event) =>
                    handleFieldChange("bio", event.target.value)
                  }
                  fullWidth
                  multiline
                  minRows={4}
                  slotProps={{
                    input: {
                      readOnly: !isEditMode || updateAccount.isPending,
                    },
                  }}
                />
              </Grid>
            </FormCard>
          </>
        )}
      </Grid>
    </Grid>
  );
}
